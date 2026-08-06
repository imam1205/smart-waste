from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.crud.usaha import (
    get_usaha_by_pelanggan,
    get_usaha_by_id,
    create_usaha,
    update_usaha,
    delete_usaha,
)
from app.models.user import User
from app.schemas.usaha import UsahaCreate, UsahaUpdate, UsahaResponse

router = APIRouter(prefix="/usaha", tags=["Usaha"])


@router.get(
    "/my",
    response_model=list[UsahaResponse],
    summary="List Usaha Saya",
)
def get_my_usaha(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Ambil semua data usaha milik pelanggan yang login."""
    if not current_user.id_pelanggan:
        raise HTTPException(status_code=403, detail="Akun ini bukan pelanggan")
    return get_usaha_by_pelanggan(db, current_user.id_pelanggan)


@router.post(
    "/",
    response_model=UsahaResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Tambah Usaha Baru",
)
def create_new_usaha(
    data: UsahaCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Tambah data usaha baru untuk pelanggan yang login."""
    if not current_user.id_pelanggan:
        raise HTTPException(status_code=403, detail="Akun ini bukan pelanggan")
    return create_usaha(db, current_user.id_pelanggan, data)


@router.put(
    "/{id_usaha}",
    response_model=UsahaResponse,
    summary="Update Usaha",
)
def update_existing_usaha(
    id_usaha: int,
    data: UsahaUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update data usaha."""
    usaha = get_usaha_by_id(db, id_usaha)
    if not usaha:
        raise HTTPException(status_code=404, detail="Usaha tidak ditemukan")
    if usaha.id_pelanggan != current_user.id_pelanggan:
        raise HTTPException(status_code=403, detail="Bukan usaha Anda")

    result = update_usaha(db, id_usaha, data)
    return result


@router.delete(
    "/{id_usaha}",
    summary="Hapus Usaha",
)
def delete_existing_usaha(
    id_usaha: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Hapus data usaha."""
    usaha = get_usaha_by_id(db, id_usaha)
    if not usaha:
        raise HTTPException(status_code=404, detail="Usaha tidak ditemukan")
    if usaha.id_pelanggan != current_user.id_pelanggan:
        raise HTTPException(status_code=403, detail="Bukan usaha Anda")

    delete_usaha(db, id_usaha)
    return {"message": "Usaha berhasil dihapus"}
