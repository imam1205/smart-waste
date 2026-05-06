from sqlalchemy.orm import Session

from app.models.deposit import Deposit


def create_deposit(
    db: Session,
    user_id: int,
    qr_token_id: int,
    weight: float,
    reward_amount: float,
) -> Deposit:
    """
    Catat transaksi deposit minyak jelantah.
    
    Args:
        db: Database session
        user_id: ID user yang melakukan deposit
        qr_token_id: ID QR token yang digunakan
        weight: Berat minyak dalam gram
        reward_amount: Jumlah insentif dalam Rupiah
    
    Returns:
        Deposit object yang baru dibuat
    """
    db_deposit = Deposit(
        user_id=user_id,
        qr_token_id=qr_token_id,
        weight=weight,
        reward_amount=reward_amount,
    )
    db.add(db_deposit)
    db.commit()
    db.refresh(db_deposit)
    return db_deposit


def get_deposits_by_user(db: Session, user_id: int) -> list[Deposit]:
    """
    Ambil semua riwayat deposit milik user tertentu.
    
    Args:
        db: Database session
        user_id: ID user
    
    Returns:
        List of Deposit objects, diurutkan dari yang terbaru
    """
    return (
        db.query(Deposit)
        .filter(Deposit.user_id == user_id)
        .order_by(Deposit.created_at.desc())
        .all()
    )
