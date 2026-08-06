from typing import Optional

from sqlalchemy.orm import Session

from app.models.usaha import Usaha
from app.schemas.usaha import UsahaCreate, UsahaUpdate


def get_usaha_by_id(db: Session, id_usaha: int) -> Optional[Usaha]:
    """Cari usaha berdasarkan ID."""
    return db.query(Usaha).filter(Usaha.id_usaha == id_usaha).first()


def get_usaha_by_pelanggan(db: Session, id_pelanggan: int) -> list[Usaha]:
    """Ambil semua usaha milik pelanggan."""
    return db.query(Usaha).filter(Usaha.id_pelanggan == id_pelanggan).all()


def create_usaha(db: Session, id_pelanggan: int, data: UsahaCreate) -> Usaha:
    """Buat data usaha baru untuk pelanggan."""
    db_usaha = Usaha(
        id_pelanggan=id_pelanggan,
        nm_usaha=data.nm_usaha,
        alamat_usaha=data.alamat_usaha,
    )
    db.add(db_usaha)
    db.commit()
    db.refresh(db_usaha)
    return db_usaha


def update_usaha(db: Session, id_usaha: int, data: UsahaUpdate) -> Optional[Usaha]:
    """Update data usaha."""
    usaha = get_usaha_by_id(db, id_usaha)
    if not usaha:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(usaha, field, value)

    db.commit()
    db.refresh(usaha)
    return usaha


def delete_usaha(db: Session, id_usaha: int) -> bool:
    """Hapus data usaha."""
    usaha = get_usaha_by_id(db, id_usaha)
    if not usaha:
        return False
    db.delete(usaha)
    db.commit()
    return True
