from typing import Optional

from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import hash_password


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """
    Cari user berdasarkan email.
    
    Args:
        db: Database session
        email: Email user yang dicari
    
    Returns:
        User object jika ditemukan, None jika tidak
    """
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
    """
    Cari user berdasarkan ID.
    
    Args:
        db: Database session
        user_id: ID user yang dicari
    
    Returns:
        User object jika ditemukan, None jika tidak
    """
    return db.query(User).filter(User.id == user_id).first()


def create_user(db: Session, user_data: UserCreate) -> User:
    """
    Buat user baru dengan password yang di-hash.
    
    Args:
        db: Database session
        user_data: Data registrasi user (nama, email, password)
    
    Returns:
        User object yang baru dibuat
    """
    hashed_pw = hash_password(user_data.password)
    db_user = User(
        nama=user_data.nama,
        email=user_data.email,
        hashed_password=hashed_pw,
        balance=0.0,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def update_balance(db: Session, user_id: int, amount: float) -> User:
    """
    Tambah saldo insentif user.
    
    Args:
        db: Database session
        user_id: ID user yang akan di-update
        amount: Jumlah saldo yang ditambahkan (dalam Rupiah)
    
    Returns:
        User object setelah update
    
    Raises:
        ValueError: Jika user tidak ditemukan
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise ValueError(f"User dengan ID {user_id} tidak ditemukan")
    user.balance += amount
    db.commit()
    db.refresh(user)
    return user
