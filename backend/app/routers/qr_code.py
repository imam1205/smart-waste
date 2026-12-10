import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, Any

from fastapi import APIRouter, Depends, HTTPException, status
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, create_access_token, settings
from app.crud.qr_token import (
    create_qr_token,
    get_qr_token_by_jti,
    mark_qr_token_as_used,
)
from app.models.user import User
from app.models.qr_token import QRToken

router = APIRouter(prefix="/qr", tags=["QR Code"])


@router.get("/generate", response_model=Dict[str, Any])
def generate_qr_token(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Men-generate JWT token khusus untuk QR Code yang berlaku selama 15 menit.
    Setiap token memiliki ID unik (jti) dan disimpan ke database sebagai token sekali pakai (one-time use).
    """
    token_jti = str(uuid.uuid4())
    access_token_expires = timedelta(minutes=15)
    expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + access_token_expires

    qr_payload = {
        "sub": current_user.email,
        "id_user": current_user.id_user,
        "id_pelanggan": current_user.id_pelanggan,
        "type": "qr_deposit",
        "jti": token_jti,
    }
    token = create_access_token(data=qr_payload, expires_delta=access_token_expires)

    # Simpan token QR ke database dengan status is_used = False
    create_qr_token(
        db=db,
        token_jti=token_jti,
        id_user=current_user.id_user,
        expires_at=expires_at,
    )

    return {"token": token, "expires_in": 15 * 60}


@router.post("/scan", response_model=Dict[str, Any])
def scan_qr_token(token_data: Dict[str, str], db: Session = Depends(get_db)):
    """
    Endpoint untuk Raspberry Pi / IoT Scanner.
    Menerima JSON: {"token": "..."}
    Memvalidasi token dan memastikan token belum pernah digunakan.
    Jika valid, tandai token sebagai sudah digunakan (is_used = True) dan return instruksi buka penutup.
    Jika token sudah pernah dipakai, kembalikan HTTP 400 Bad Request.
    """
    raw_token = token_data.get("token")
    if not raw_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token tidak ditemukan",
        )

    token = raw_token.strip()

    try:
        # Verifikasi token JWT
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        token_type = payload.get("type")
        if token_type != "qr_deposit":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Tipe token tidak valid (bukan QR deposit)",
            )

        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Kredensial tidak valid",
            )

        token_jti = payload.get("jti")
        if not token_jti:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Format token QR sudah kedaluwarsa atau tidak valid",
            )

        qr_record = get_qr_token_by_jti(db, token_jti)
        if not qr_record:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Token QR tidak valid atau tidak terdaftar di database",
            )

        if qr_record.is_used:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Token QR sudah pernah digunakan. Silakan generate QR baru.",
            )

        # Tandai token sudah digunakan (1 kali pakai)
        mark_qr_token_as_used(db, qr_record)

        return {
            "status": "success",
            "message": "Token valid. Buka penutup tempat sampah.",
            "user_email": email,
            "id_user": payload.get("id_user"),
            "id_pelanggan": payload.get("id_pelanggan"),
        }

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token QR tidak valid atau sudah kedaluwarsa",
        )


@router.get("/status/{token_jti}", response_model=Dict[str, Any])
def check_qr_token_status(
    token_jti: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Endpoint untuk mobile app mengecek apakah token QR sudah di-scan oleh mesin IoT.
    Mobile app memanggilnya secara polling setelah QR code ditampilkan, sehingga
    ketika mesin scan dan backend menandai token sebagai `is_used=True`,
    mobile app otomatis mendeteksi dan berpindah ke halaman proses deposit.
    """
    qr_record = get_qr_token_by_jti(db, token_jti)
    if not qr_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token QR tidak ditemukan",
        )

    # Pastikan user hanya bisa cek token miliknya sendiri
    if qr_record.id_user != current_user.id_user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tidak diizinkan mengakses token ini",
        )

    return {
        "token_jti": token_jti,
        "is_used": qr_record.is_used,
        "used_at": str(qr_record.used_at) if qr_record.used_at else None,
        "is_expired": qr_record.expires_at < datetime.now(timezone.utc).replace(tzinfo=None),
    }
