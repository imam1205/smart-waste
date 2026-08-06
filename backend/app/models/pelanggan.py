from sqlalchemy import Column, BigInteger, String
from sqlalchemy.orm import relationship
from app.core.database import Base


class Pelanggan(Base):
    """
    Model tabel pelanggan.
    Menyimpan data pribadi pelanggan (KTP, HP, alamat).
    """

    __tablename__ = "pelanggan"

    id_pelanggan = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    nm_pelanggan = Column(String(255), nullable=False)
    nik_ktp = Column(String(255), nullable=True)
    hp = Column(String(255), nullable=True)
    alamat_ktp = Column(String(255), nullable=True)

    # Relationships
    user = relationship("User", back_populates="pelanggan", uselist=False)
    usaha = relationship("Usaha", back_populates="pelanggan")
    sotran_minyak = relationship("SotoranMinyak", back_populates="pelanggan")
    tarik_dana = relationship("TarikDana", back_populates="pelanggan")
    simpanan_minyak = relationship(
        "SimpananMinyakPelanggan", back_populates="pelanggan", uselist=False
    )

    def __repr__(self):
        return f"<Pelanggan(id={self.id_pelanggan}, nama='{self.nm_pelanggan}')>"
