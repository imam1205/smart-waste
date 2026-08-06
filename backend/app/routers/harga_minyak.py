from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.crud.harga_minyak import (
    get_harga_minyak_terkini,
    get_all_harga_minyak,
    create_harga_minyak,
    update_harga_minyak,
)
from app.models.user import User
from app.schemas.harga_minyak import HargaMinyakCreate, HargaMinyakUpdate, HargaMinyakResponse

router = APIRouter(prefix="/harga-minyak", tags=["Harga Minyak"])


@router.get(
    "/terkini",
    response_model=HargaMinyakResponse,
    summary="Harga Minyak Terkini",
)
def get_current_price(db: Session = Depends(get_db)):
    """Ambil harga minyak terkini (publik, bisa diakses tanpa login)."""
    harga = get_harga_minyak_terkini(db)
    if not harga:
        raise HTTPException(404, "Harga minyak belum diset")
    return harga


@router.get(
    "/",
    response_model=list[HargaMinyakResponse],
    summary="Riwayat Harga Minyak",
)
def list_harga(db: Session = Depends(get_db)):
    """Ambil semua data harga minyak."""
    return get_all_harga_minyak(db)


@router.post(
    "/",
    response_model=HargaMinyakResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Set Harga Minyak Baru (Admin)",
)
def set_harga(
    data: HargaMinyakCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Set harga minyak baru. Admin-only."""
    if current_user.role != "admin":
        raise HTTPException(403, "Hanya admin yang bisa mengakses")
    return create_harga_minyak(db, data)


@router.put(
    "/{id_harga}",
    response_model=HargaMinyakResponse,
    summary="Update Harga Minyak (Admin)",
)
def edit_harga(
    id_harga: int,
    data: HargaMinyakUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update harga minyak. Admin-only."""
    if current_user.role != "admin":
        raise HTTPException(403, "Hanya admin yang bisa mengakses")
    result = update_harga_minyak(db, id_harga, data.harga_minyak)
    if not result:
        raise HTTPException(404, "Harga minyak tidak ditemukan")
    return result
