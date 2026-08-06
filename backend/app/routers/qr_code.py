from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import Dict, Any

from app.core.database import get_db
from app.core.security import get_current_user, create_access_token, settings
from jose import JWTError, jwt
from app.models.user import User

router = APIRouter(prefix="/qr", tags=["QR Code"])

@router.get("/generate", response_model=Dict[str, Any])
def generate_qr_token(current_user: User = Depends(get_current_user)):
    """
    Men-generate JWT token khusus untuk QR Code yang berlaku selama 15 menit.
    Berisi informasi user (email dan id_user).
    """
    qr_payload = {
        "sub": current_user.email,
        "id_user": current_user.id_user,
        "type": "qr_deposit"
    }
    # Token berlaku selama 15 menit sesuai indikator di frontend
    access_token_expires = timedelta(minutes=15)
    token = create_access_token(data=qr_payload, expires_delta=access_token_expires)
    
    return {"token": token, "expires_in": 15 * 60}


@router.post("/scan", response_model=Dict[str, Any])
def scan_qr_token(token_data: Dict[str, str], db: Session = Depends(get_db)):
    """
    Endpoint untuk Raspberry Pi.
    Menerima JSON: {"token": "..."}
    Memvalidasi token. Jika valid, return instruksi buka penutup.
    """
    token = token_data.get("token")
    if not token:
        raise HTTPException(status_code=400, detail="Token tidak ditemukan")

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
            
        # Di sini Anda bisa menambahkan logika tambahan, misalnya
        # mencatat log aktivitas scan, memastikan user aktif, dll.
        
        return {
            "status": "success", 
            "message": "Token valid. Buka penutup tempat sampah.",
            "user_email": email
        }
        
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token QR tidak valid atau sudah kedaluwarsa",
        )
