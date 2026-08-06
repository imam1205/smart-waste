from typing import Optional

from sqlalchemy.orm import Session

from app.models.simpanan_minyak_pelanggan import SimpananMinyakPelanggan


def get_simpanan_by_pelanggan(
    db: Session, id_pelanggan: int
) -> Optional[SimpananMinyakPelanggan]:
    """Ambil data simpanan minyak berdasarkan id_pelanggan."""
    return (
        db.query(SimpananMinyakPelanggan)
        .filter(SimpananMinyakPelanggan.id_pelanggan == id_pelanggan)
        .first()
    )


def get_or_create_simpanan(
    db: Session, id_pelanggan: int
) -> SimpananMinyakPelanggan:
    """Ambil simpanan pelanggan, buat jika belum ada."""
    simpanan = get_simpanan_by_pelanggan(db, id_pelanggan)
    if not simpanan:
        simpanan = SimpananMinyakPelanggan(
            id_pelanggan=id_pelanggan,
            nominal_uang_dimiliki=0.0,
            total_stor_minyak=0.0,
            total_tarik_uang_dimiki=0.0,
        )
        db.add(simpanan)
        db.commit()
        db.refresh(simpanan)
    return simpanan
