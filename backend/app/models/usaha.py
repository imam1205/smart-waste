from sqlalchemy import Column, BigInteger, String, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base


class Usaha(Base):
    """
    Model tabel usaha.
    Menyimpan data usaha milik pelanggan.
    """

    __tablename__ = "usaha"

    id_usaha = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    id_pelanggan = Column(
        BigInteger, ForeignKey("pelanggan.id_pelanggan"), nullable=False, index=True
    )
    nm_usaha = Column(String(255), nullable=False)
    alamat_usaha = Column(String(255), nullable=True)

    # Relationships
    pelanggan = relationship("Pelanggan", back_populates="usaha")

    def __repr__(self):
        return f"<Usaha(id={self.id_usaha}, nama='{self.nm_usaha}')>"
