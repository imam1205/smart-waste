from datetime import datetime

from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import relationship

from app.core.database import Base


class User(Base):
    """
    Model tabel Users.
    Menyimpan data pengguna termasuk saldo insentif digital.
    """

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nama = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    balance = Column(Float, default=0.0, nullable=False)
    created_at = Column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    # Relationships
    qr_tokens = relationship("QRToken", back_populates="user", cascade="all, delete-orphan")
    deposits = relationship("Deposit", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User(id={self.id}, nama='{self.nama}', email='{self.email}')>"
