from sqlalchemy import Column, Integer, Float
from app.core.database import Base


class HargaMinyak(Base):
    """
    Model tabel harga_minyak.
    Menyimpan harga minyak per satuan (referensi).
    """

    __tablename__ = "harga_minyak"

    id_harga_minyak = Column(Integer, primary_key=True, index=True, autoincrement=True)
    harga_minyak = Column(Float, nullable=False, comment="Harga minyak per satuan")

    def __repr__(self):
        return f"<HargaMinyak(id={self.id_harga_minyak}, harga={self.harga_minyak})>"
