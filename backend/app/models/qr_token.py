from datetime import datetime, timedelta

from sqlalchemy import Column, Integer, String, Enum, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class QRToken(Base):
    """
    Model tabel QR_Tokens.
    Menyimpan token UUID sekali pakai untuk proses deposit minyak jelantah.
    Token berlaku selama 15 menit sejak dibuat.
    """

    __tablename__ = "qr_tokens"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    token = Column(String(36), unique=True, nullable=False, index=True)
    status = Column(
        Enum("active", "expired", name="qr_status"),
        default="active",
        nullable=False,
    )
    created_at = Column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    expired_at = Column(
        DateTime,
        default=lambda: datetime.utcnow() + timedelta(minutes=15),
        nullable=False,
    )

    # Relationships
    user = relationship("User", back_populates="qr_tokens")
    deposits = relationship("Deposit", back_populates="qr_token")

    def is_valid(self) -> bool:
        """Cek apakah token masih aktif dan belum kedaluwarsa."""
        now = datetime.utcnow()
        # Handle both naive and aware datetimes
        expired = self.expired_at
        if expired.tzinfo is not None:
            expired = expired.replace(tzinfo=None)
        return self.status == "active" and now < expired

    def __repr__(self):
        return f"<QRToken(id={self.id}, token='{self.token}', status='{self.status}')>"
