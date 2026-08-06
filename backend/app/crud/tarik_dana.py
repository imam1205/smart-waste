from datetime import datetime

from sqlalchemy.orm import Session

from app.models.tarik_dana import TarikDana
from app.models.simpanan_minyak_pelanggan import SimpananMinyakPelanggan


def create_tarik_dana(
    db: Session,
    id_pelanggan: int,
    nominal_tarik_dana: float,
    qty_tarik_dana: float = None,
) -> TarikDana:
    """
    Catat penarikan dana.
    Mengurangi saldo di simpanan_minyak_pelanggan.
    """
    now = datetime.now()

    # Catat tarik dana
    tarik = TarikDana(
        id_pelanggan=id_pelanggan,
        tgl_tarik_dana=now.date(),
        waktu_tarik_dana=now.time(),
        qty_tarik_dana=qty_tarik_dana,
        nominal_tarik_dana=nominal_tarik_dana,
    )
    db.add(tarik)

    # Update simpanan minyak pelanggan
    simpanan = (
        db.query(SimpananMinyakPelanggan)
        .filter(SimpananMinyakPelanggan.id_pelanggan == id_pelanggan)
        .first()
    )
    if simpanan:
        simpanan.nominal_uang_dimiliki -= nominal_tarik_dana
        simpanan.total_tarik_uang_dimiki += nominal_tarik_dana

    db.commit()
    db.refresh(tarik)
    return tarik


def get_tarik_dana_by_pelanggan(
    db: Session, id_pelanggan: int
) -> list[TarikDana]:
    """Ambil semua riwayat penarikan dana milik pelanggan."""
    return (
        db.query(TarikDana)
        .filter(TarikDana.id_pelanggan == id_pelanggan)
        .order_by(TarikDana.tgl_tarik_dana.desc(), TarikDana.waktu_tarik_dana.desc())
        .all()
    )


def get_all_tarik_dana(db: Session, skip: int = 0, limit: int = 100) -> list[TarikDana]:
    """Ambil semua data penarikan (untuk admin)."""
    return (
        db.query(TarikDana)
        .order_by(TarikDana.tgl_tarik_dana.desc(), TarikDana.waktu_tarik_dana.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
