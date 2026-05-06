import uuid
from typing import Optional

from sqlalchemy.orm import Session

from app.models.qr_token import QRToken


def create_qr_token(db: Session, user_id: int) -> QRToken:
    """
    Generate QR token UUID sekali pakai untuk user.
    Token berlaku selama 15 menit (diatur di model default).
    
    Args:
        db: Database session
        user_id: ID user yang membuat QR token
    
    Returns:
        QRToken object yang baru dibuat
    """
    token_str = str(uuid.uuid4())
    db_token = QRToken(
        user_id=user_id,
        token=token_str,
        status="active",
    )
    db.add(db_token)
    db.commit()
    db.refresh(db_token)
    return db_token


def get_qr_token_by_token(db: Session, token_str: str) -> Optional[QRToken]:
    """
    Cari QR token berdasarkan UUID string.
    
    Args:
        db: Database session
        token_str: UUID string dari QR code
    
    Returns:
        QRToken object jika ditemukan, None jika tidak
    """
    return db.query(QRToken).filter(QRToken.token == token_str).first()


def get_qr_token_by_id(db: Session, token_id: int) -> Optional[QRToken]:
    """
    Cari QR token berdasarkan ID.
    
    Args:
        db: Database session
        token_id: ID QR token
    
    Returns:
        QRToken object jika ditemukan, None jika tidak
    """
    return db.query(QRToken).filter(QRToken.id == token_id).first()


def expire_qr_token(db: Session, token_id: int) -> QRToken:
    """
    Ubah status QR token menjadi 'expired'.
    Dipanggil setelah deposit berhasil diselesaikan.
    
    Args:
        db: Database session
        token_id: ID QR token yang akan di-expire
    
    Returns:
        QRToken object setelah update
    
    Raises:
        ValueError: Jika token tidak ditemukan
    """
    db_token = db.query(QRToken).filter(QRToken.id == token_id).first()
    if not db_token:
        raise ValueError(f"QR Token dengan ID {token_id} tidak ditemukan")
    db_token.status = "expired"
    db.commit()
    db.refresh(db_token)
    return db_token
