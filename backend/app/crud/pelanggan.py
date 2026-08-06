from typing import Optional

from sqlalchemy.orm import Session

from app.models.pelanggan import Pelanggan
from app.schemas.pelanggan import PelangganCreate, PelangganUpdate


def get_pelanggan_by_id(db: Session, id_pelanggan: int) -> Optional[Pelanggan]:
    """Cari pelanggan berdasarkan ID."""
    return db.query(Pelanggan).filter(Pelanggan.id_pelanggan == id_pelanggan).first()


def get_all_pelanggan(db: Session, skip: int = 0, limit: int = 100) -> list[Pelanggan]:
    """Ambil semua data pelanggan."""
    return db.query(Pelanggan).offset(skip).limit(limit).all()


def create_pelanggan(db: Session, data: PelangganCreate) -> Pelanggan:
    """Buat pelanggan baru."""
    db_pelanggan = Pelanggan(
        nm_pelanggan=data.nm_pelanggan,
        nik_ktp=data.nik_ktp,
        hp=data.hp,
        alamat_ktp=data.alamat_ktp,
    )
    db.add(db_pelanggan)
    db.commit()
    db.refresh(db_pelanggan)
    return db_pelanggan


def update_pelanggan(
    db: Session, id_pelanggan: int, data: PelangganUpdate
) -> Optional[Pelanggan]:
    """Update data pelanggan."""
    pelanggan = get_pelanggan_by_id(db, id_pelanggan)
    if not pelanggan:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(pelanggan, field, value)

    db.commit()
    db.refresh(pelanggan)
    return pelanggan


def delete_pelanggan(db: Session, id_pelanggan: int) -> bool:
    """Hapus pelanggan."""
    pelanggan = get_pelanggan_by_id(db, id_pelanggan)
    if not pelanggan:
        return False
    db.delete(pelanggan)
    db.commit()
    return True
