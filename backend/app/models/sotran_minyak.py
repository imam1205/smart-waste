from sqlalchemy import Column, BigInteger, Date, Time, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base


class SotoranMinyak(Base):
    """
    Model tabel sotran_minyak.
    Mencatat setiap transaksi penyetoran minyak jelantah.
    """

    __tablename__ = "sotran_minyak"

    id_storan_minyak = Column(
        BigInteger, primary_key=True, index=True, autoincrement=True
    )
    id_pelanggan = Column(
        BigInteger, ForeignKey("pelanggan.id_pelanggan"), nullable=False, index=True
    )
    tgl_setoran_minyak = Column(Date, nullable=False)
    jam_storan_minyak = Column(Time, nullable=False)
    qty_stor = Column(Float, nullable=False, comment="Jumlah/berat minyak yang disetor")
    harga_storan_minyak = Column(
        Float, nullable=False, comment="Nilai harga dari setoran minyak"
    )

    # Relationships
    pelanggan = relationship("Pelanggan", back_populates="sotran_minyak")

    def __repr__(self):
        return (
            f"<SotoranMinyak(id={self.id_storan_minyak}, "
            f"qty={self.qty_stor}, harga={self.harga_storan_minyak})>"
        )
