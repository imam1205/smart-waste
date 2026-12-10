from datetime import date, time, datetime

from sqlalchemy.orm import Session

from app.models.sotran_minyak import SotoranMinyak
from app.models.harga_minyak import HargaMinyak
from app.models.simpanan_minyak_pelanggan import SimpananMinyakPelanggan


def get_harga_minyak_terkini(db: Session) -> float:
    """Ambil harga minyak terkini dari tabel harga_minyak."""
    harga = db.query(HargaMinyak).order_by(HargaMinyak.id_harga_minyak.desc()).first()
    if harga:
        return harga.harga_minyak
    return 0.0


def create_setoran(
    db: Session,
    id_pelanggan: int,
    qty_stor: float,
) -> SotoranMinyak:
    """
    Catat setoran minyak baru.
    Otomatis menghitung harga berdasarkan harga_minyak terkini
    dan update simpanan_minyak_pelanggan.
    """
    now = datetime.now()
    harga_per_satuan = get_harga_minyak_terkini(db)
    harga_total = (qty_stor / 1000.0) * harga_per_satuan

    # Catat setoran
    setoran = SotoranMinyak(
        id_pelanggan=id_pelanggan,
        tgl_setoran_minyak=now.date(),
        jam_storan_minyak=now.time(),
        qty_stor=qty_stor,
        harga_storan_minyak=harga_total,
    )
    db.add(setoran)

    # Update simpanan minyak pelanggan
    simpanan = (
        db.query(SimpananMinyakPelanggan)
        .filter(SimpananMinyakPelanggan.id_pelanggan == id_pelanggan)
        .first()
    )
    if simpanan:
        simpanan.total_stor_minyak += qty_stor
        simpanan.nominal_uang_dimiliki += harga_total
    else:
        # Buat record baru jika belum ada
        simpanan = SimpananMinyakPelanggan(
            id_pelanggan=id_pelanggan,
            nominal_uang_dimiliki=harga_total,
            total_stor_minyak=qty_stor,
            total_tarik_uang_dimiki=0.0,
        )
        db.add(simpanan)

    db.commit()
    db.refresh(setoran)
    return setoran


def get_setoran_by_pelanggan(
    db: Session, id_pelanggan: int
) -> list[SotoranMinyak]:
    """Ambil semua riwayat setoran minyak milik pelanggan."""
    return (
        db.query(SotoranMinyak)
        .filter(SotoranMinyak.id_pelanggan == id_pelanggan)
        .order_by(SotoranMinyak.tgl_setoran_minyak.desc(), SotoranMinyak.jam_storan_minyak.desc())
        .all()
    )


def get_all_setoran(db: Session, skip: int = 0, limit: int = 100) -> list[SotoranMinyak]:
    """Ambil semua data setoran (untuk admin)."""
    return (
        db.query(SotoranMinyak)
        .order_by(SotoranMinyak.tgl_setoran_minyak.desc(), SotoranMinyak.jam_storan_minyak.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
