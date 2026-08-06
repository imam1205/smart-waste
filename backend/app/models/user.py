from sqlalchemy import Column, BigInteger, String, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base


class User(Base):
    """
    Model tabel user.
    Menyimpan data login/akun (username, password, email, role).
    Terhubung ke tabel pelanggan via id_pelanggan.
    """

    __tablename__ = "user"

    id_user = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    id_pelanggan = Column(
        BigInteger,
        ForeignKey("pelanggan.id_pelanggan"),
        nullable=True,
        index=True,
    )
    username = Column(String(255), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False, comment="Hashed password")
    email = Column(String(255), unique=True, nullable=False, index=True)
    role = Column(String(255), nullable=False, default="pelanggan")

    # Relationships
    pelanggan = relationship("Pelanggan", back_populates="user")

    def __repr__(self):
        return f"<User(id={self.id_user}, username='{self.username}', role='{self.role}')>"
