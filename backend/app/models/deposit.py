from datetime import datetime

from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class Deposit(Base):
    """
    Model tabel Deposits.
    Mencatat setiap transaksi penyetoran minyak jelantah beserta reward yang diberikan.
    """

    __tablename__ = "deposits"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    qr_token_id = Column(Integer, ForeignKey("qr_tokens.id"), nullable=True)
    weight = Column(Float, nullable=False, comment="Berat minyak dalam gram")
    reward_amount = Column(Float, nullable=False, comment="Jumlah insentif dalam Rupiah")
    created_at = Column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    # Relationships
    user = relationship("User", back_populates="deposits")
    qr_token = relationship("QRToken", back_populates="deposits")

    def __repr__(self):
        return (
            f"<Deposit(id={self.id}, weight={self.weight}g, "
            f"reward=Rp{self.reward_amount})>"
        )
