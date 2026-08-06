from typing import Optional

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.pelanggan import Pelanggan
from app.models.simpanan_minyak_pelanggan import SimpananMinyakPelanggan
from app.schemas.user import UserCreate
from app.core.security import hash_password


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """Cari user berdasarkan email."""
    return db.query(User).filter(User.email == email).first()


def get_user_by_username(db: Session, username: str) -> Optional[User]:
    """Cari user berdasarkan username."""
    return db.query(User).filter(User.username == username).first()


def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
    """Cari user berdasarkan ID."""
    return db.query(User).filter(User.id_user == user_id).first()


def create_user(db: Session, user_data: UserCreate) -> User:
    """
    Buat user baru beserta data pelanggan.
    Otomatis membuat record di tabel pelanggan dan simpanan_minyak_pelanggan.
    """
    # Buat pelanggan terlebih dahulu
    pelanggan = Pelanggan(
        nm_pelanggan=user_data.nm_pelanggan,
        nik_ktp=user_data.nik_ktp,
        hp=user_data.hp,
        alamat_ktp=user_data.alamat_ktp,
    )
    db.add(pelanggan)
    db.flush()  # Dapatkan id_pelanggan

    # Buat user
    hashed_pw = hash_password(user_data.password)
    db_user = User(
        id_pelanggan=pelanggan.id_pelanggan,
        username=user_data.username,
        password=hashed_pw,
        email=user_data.email,
        role="pelanggan",
    )
    db.add(db_user)

    # Buat record simpanan_minyak_pelanggan (saldo awal 0)
    simpanan = SimpananMinyakPelanggan(
        id_pelanggan=pelanggan.id_pelanggan,
        nominal_uang_dimiliki=0.0,
        total_stor_minyak=0.0,
        total_tarik_uang_dimiki=0.0,
    )
    db.add(simpanan)

    db.commit()
    db.refresh(db_user)
    return db_user


def create_admin_user(
    db: Session, username: str, email: str, password: str
) -> User:
    """Buat user admin (tanpa pelanggan)."""
    hashed_pw = hash_password(password)
    db_user = User(
        username=username,
        password=hashed_pw,
        email=email,
        role="admin",
        id_pelanggan=None,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
