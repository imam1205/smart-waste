from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.orm import Session
from app.models.qr_token import QRToken


def get_naive_utc():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def create_qr_token(
    db: Session, token_jti: str, id_user: int, expires_at: datetime
) -> QRToken:
    """Menyimpan record token QR baru yang belum digunakan."""
    db_qr = QRToken(
        token_jti=token_jti,
        id_user=id_user,
        is_used=False,
        created_at=get_naive_utc(),
        expires_at=expires_at.replace(tzinfo=None) if expires_at.tzinfo else expires_at,
    )
    db.add(db_qr)
    db.commit()
    db.refresh(db_qr)
    return db_qr


def get_qr_token_by_jti(db: Session, token_jti: str) -> Optional[QRToken]:
    """Mengambil record token QR berdasarkan jti."""
    return db.query(QRToken).filter(QRToken.token_jti == token_jti).first()


def mark_qr_token_as_used(db: Session, qr_token: QRToken) -> QRToken:
    """Menandai token QR sebagai sudah digunakan."""
    qr_token.is_used = True
    qr_token.used_at = get_naive_utc()
    db.commit()
    db.refresh(qr_token)
    return qr_token
