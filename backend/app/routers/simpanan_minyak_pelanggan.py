from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.crud.simpanan_minyak_pelanggan import get_or_create_simpanan
from app.models.user import User
from app.schemas.simpanan_minyak_pelanggan import SimpananMinyakPelangganResponse

router = APIRouter(prefix="/simpanan", tags=["Simpanan Minyak Pelanggan"])


@router.get(
    "/my",
    response_model=SimpananMinyakPelangganResponse,
    summary="Saldo & Simpanan Saya",
)
def get_my_simpanan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Ambil ringkasan simpanan minyak dan saldo pelanggan yang login.
    Menampilkan total stor minyak, saldo uang, dan total penarikan.

    **Autentikasi diperlukan**: Bearer Token (JWT)
    """
    if not current_user.id_pelanggan:
        raise HTTPException(403, "Akun ini bukan pelanggan")
    simpanan = get_or_create_simpanan(db, current_user.id_pelanggan)
    return simpanan
