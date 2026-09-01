from datetime import datetime, timezone
from sqlalchemy import Column, BigInteger, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

BigIntType = BigInteger().with_variant(Integer, "sqlite")


def utc_now_naive():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class QRToken(Base):
    """
    Model tabel qr_tokens.
    Menyimpan token QR yang digenerate untuk sekali pakai (one-time use).
    """

    __tablename__ = "qr_tokens"

    id_qr_token = Column(BigIntType, primary_key=True, index=True, autoincrement=True)
    token_jti = Column(String(255), unique=True, nullable=False, index=True)
    id_user = Column(
        BigIntType,
        ForeignKey("user.id_user"),
        nullable=False,
        index=True,
    )
    is_used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=utc_now_naive, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used_at = Column(DateTime, nullable=True)

    # Relationships
    user = relationship("User", backref="qr_tokens")

    def __repr__(self):
        return f"<QRToken(id={self.id_qr_token}, jti='{self.token_jti}', is_used={self.is_used})>"
