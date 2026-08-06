from sqlalchemy import Column, BigInteger, Date, Time, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base


class TarikDana(Base):
    """
    Model tabel tarik_dana.
    Mencatat setiap transaksi penarikan dana/reward pelanggan.
    """

    __tablename__ = "tarik_dana"

    id_tarik_dana = Column(
        BigInteger, primary_key=True, index=True, autoincrement=True
    )
    id_pelanggan = Column(
        BigInteger, ForeignKey("pelanggan.id_pelanggan"), nullable=False, index=True
    )
    tgl_tarik_dana = Column(Date, nullable=False)
    waktu_tarik_dana = Column(Time, nullable=False)
    qty_tarik_dana = Column(Float, nullable=True, comment="Jumlah/quantity penarikan")
    nominal_tarik_dana = Column(
        Float, nullable=False, comment="Nominal uang yang ditarik"
    )

    # Relationships
    pelanggan = relationship("Pelanggan", back_populates="tarik_dana")

    def __repr__(self):
        return (
            f"<TarikDana(id={self.id_tarik_dana}, "
            f"nominal={self.nominal_tarik_dana})>"
        )
