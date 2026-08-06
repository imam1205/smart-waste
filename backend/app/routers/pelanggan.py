from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.crud.pelanggan import (
    get_pelanggan_by_id,
    get_all_pelanggan,
    update_pelanggan,
)
from app.models.user import User
from app.schemas.pelanggan import (
    PelangganResponse,
    PelangganUpdate,
    PelangganQRResponse,
)

router = APIRouter(prefix="/pelanggan", tags=["Pelanggan"])


@router.get(
    "/qr",
    response_model=PelangganQRResponse,
    summary="Get QR Code Data",
    description="Mendapatkan id_pelanggan untuk ditampilkan sebagai QR code. "
    "QR code ini digunakan saat scan di mesin setoran minyak.",
)
def get_qr_data(current_user: User = Depends(get_current_user)):
    """
    Ambil data untuk QR code pelanggan.
    QR code berisi id_pelanggan yang bisa di-scan mesin IoT.

    **Autentikasi diperlukan**: Bearer Token (JWT)
    """
    if not current_user.pelanggan:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akun ini bukan pelanggan",
        )

    return PelangganQRResponse(
        id_pelanggan=current_user.pelanggan.id_pelanggan,
        nm_pelanggan=current_user.pelanggan.nm_pelanggan,
    )


@router.get(
    "/me",
    response_model=PelangganResponse,
    summary="Get Data Pelanggan Saya",
)
def get_my_pelanggan(current_user: User = Depends(get_current_user)):
    """Ambil data pelanggan milik user yang login."""
    if not current_user.pelanggan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data pelanggan tidak ditemukan",
        )
    return current_user.pelanggan


@router.put(
    "/me",
    response_model=PelangganResponse,
    summary="Update Data Pelanggan Saya",
)
def update_my_pelanggan(
    data: PelangganUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update data pelanggan milik user yang login."""
    if not current_user.id_pelanggan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data pelanggan tidak ditemukan",
        )

    pelanggan = update_pelanggan(db, current_user.id_pelanggan, data)
    if not pelanggan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pelanggan tidak ditemukan",
        )
    return pelanggan


@router.get(
    "/",
    response_model=list[PelangganResponse],
    summary="List Semua Pelanggan (Admin)",
)
def list_pelanggan(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Ambil semua data pelanggan. Admin-only."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Hanya admin yang bisa mengakses",
        )
    return get_all_pelanggan(db, skip=skip, limit=limit)
