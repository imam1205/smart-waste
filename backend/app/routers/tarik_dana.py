"""
app/routers/tarik_dana.py
Endpoint untuk penarikan dana/reward pelanggan.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.crud.tarik_dana import (
    create_tarik_dana,
    get_tarik_dana_by_pelanggan,
    get_all_tarik_dana,
)
from app.crud.simpanan_minyak_pelanggan import get_or_create_simpanan
from app.models.user import User
from app.schemas.tarik_dana import TarikDanaCreate, TarikDanaResponse

router = APIRouter(prefix="/tarik-dana", tags=["Tarik Dana"])


@router.post("/request")
def request_tarik_dana(
    data: TarikDanaCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Pelanggan meminta tarik dana dari saldo reward.
    Saldo dikurangi dan tarik dana dicatat.
    """
    if not current_user.id_pelanggan:
        raise HTTPException(403, "Akun ini bukan pelanggan")

    # Cek saldo
    simpanan = get_or_create_simpanan(db, current_user.id_pelanggan)
    if simpanan.nominal_uang_dimiliki < data.nominal_tarik_dana:
        raise HTTPException(
            400,
            f"Saldo tidak cukup. Saldo kamu: Rp{simpanan.nominal_uang_dimiliki:,.0f}",
        )

    # Catat tarik dana (otomatis update simpanan)
    tarik = create_tarik_dana(
        db,
        id_pelanggan=current_user.id_pelanggan,
        nominal_tarik_dana=data.nominal_tarik_dana,
        qty_tarik_dana=data.qty_tarik_dana,
    )

    # Refresh simpanan untuk saldo terkini
    db.refresh(simpanan)

    return {
        "message": "Penarikan dana berhasil dicatat",
        "tarik_dana": {
            "id_tarik_dana": tarik.id_tarik_dana,
            "nominal_tarik_dana": tarik.nominal_tarik_dana,
            "tgl_tarik_dana": str(tarik.tgl_tarik_dana),
        },
        "sisa_saldo": simpanan.nominal_uang_dimiliki,
    }


@router.get(
    "/history",
    response_model=list[TarikDanaResponse],
    summary="Riwayat Penarikan Saya",
)
def get_my_tarik_dana(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Ambil riwayat penarikan dana milik pelanggan yang login."""
    if not current_user.id_pelanggan:
        raise HTTPException(403, "Akun ini bukan pelanggan")
    return get_tarik_dana_by_pelanggan(db, current_user.id_pelanggan)


@router.get(
    "/",
    response_model=list[TarikDanaResponse],
    summary="Semua Penarikan (Admin)",
)
def get_all_tarik_dana_admin(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Ambil semua data penarikan. Admin-only."""
    if current_user.role != "admin":
        raise HTTPException(403, "Hanya admin yang bisa mengakses")
    return get_all_tarik_dana(db, skip=skip, limit=limit)
