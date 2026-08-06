from typing import Optional

from sqlalchemy.orm import Session

from app.models.harga_minyak import HargaMinyak
from app.schemas.harga_minyak import HargaMinyakCreate


def get_harga_minyak_terkini(db: Session) -> Optional[HargaMinyak]:
    """Ambil harga minyak terkini (record terakhir)."""
    return db.query(HargaMinyak).order_by(HargaMinyak.id_harga_minyak.desc()).first()


def get_all_harga_minyak(db: Session) -> list[HargaMinyak]:
    """Ambil semua data harga minyak."""
    return db.query(HargaMinyak).order_by(HargaMinyak.id_harga_minyak.desc()).all()


def create_harga_minyak(db: Session, data: HargaMinyakCreate) -> HargaMinyak:
    """Buat harga minyak baru."""
    harga = HargaMinyak(harga_minyak=data.harga_minyak)
    db.add(harga)
    db.commit()
    db.refresh(harga)
    return harga


def update_harga_minyak(
    db: Session, id_harga: int, harga_baru: float
) -> Optional[HargaMinyak]:
    """Update harga minyak."""
    harga = db.query(HargaMinyak).filter(HargaMinyak.id_harga_minyak == id_harga).first()
    if not harga:
        return None
    harga.harga_minyak = harga_baru
    db.commit()
    db.refresh(harga)
    return harga
