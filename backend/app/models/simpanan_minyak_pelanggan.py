from sqlalchemy import Column, BigInteger, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base


class SimpananMinyakPelanggan(Base):
    """
    Model tabel simpanana_minyak_pelanggan.
    Ringkasan saldo uang dan total setoran minyak pelanggan.
    """

    __tablename__ = "simpanana_minyak_pelanggan"

    id_simpanan_minyak_pelanggan = Column(
        BigInteger, primary_key=True, index=True, autoincrement=True
    )
    id_pelanggan = Column(
        BigInteger,
        ForeignKey("pelanggan.id_pelanggan"),
        nullable=False,
        unique=True,
        index=True,
    )
    nominal_uang_dimiliki = Column(
        Float, default=0.0, comment="Saldo uang yang dimiliki pelanggan"
    )
    total_stor_minyak = Column(
        Float, default=0.0, comment="Total akumulasi setoran minyak"
    )
    total_tarik_uang_dimiki = Column(
        Float, default=0.0, comment="Total akumulasi uang yang sudah ditarik"
    )

    # Relationships
    pelanggan = relationship("Pelanggan", back_populates="simpanan_minyak")

    def __repr__(self):
        return (
            f"<SimpananMinyakPelanggan(id={self.id_simpanan_minyak_pelanggan}, "
            f"saldo={self.nominal_uang_dimiliki})>"
        )
