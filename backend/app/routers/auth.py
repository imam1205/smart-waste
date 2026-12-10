from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.core.security import verify_password, create_access_token, get_current_user
from app.crud.user import get_user_by_email, get_user_by_username, create_user
from app.crud.simpanan_minyak_pelanggan import get_or_create_simpanan
from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserResponse,
    UserWithPelangganResponse,
    PelangganInfo,
    Token,
)
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrasi User Baru",
    description="Membuat akun user baru (pelanggan) beserta data pelanggan. "
    "Username dan email harus unik.",
)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Registrasi user baru (pelanggan).

    - **username**: Username unik (min 3 karakter)
    - **email**: Email valid dan unik
    - **password**: Password minimal 6 karakter
    - **nm_pelanggan**: Nama lengkap pelanggan
    - **nik_ktp**: NIK KTP (opsional)
    - **hp**: Nomor HP (opsional)
    - **alamat_ktp**: Alamat KTP (opsional)
    """
    # Cek username sudah terpakai
    if get_user_by_username(db, username=user_data.username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username sudah digunakan",
        )

    # Cek email sudah terdaftar
    if get_user_by_email(db, email=user_data.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email sudah terdaftar",
        )

    new_user = create_user(db, user_data)
    return new_user


@router.post(
    "/login",
    response_model=Token,
    summary="Login User",
    description="Login menggunakan email dan password. "
    "Mengembalikan JWT access token untuk autentikasi selanjutnya.",
)
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """
    Login user dan dapatkan JWT token.
    Berlaku untuk semua role (pelanggan & admin).
    """
    user = get_user_by_email(db, email=user_data.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not verify_password(user_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=access_token_expires,
    )

    return Token(access_token=access_token, token_type="bearer")


@router.get(
    "/me",
    response_model=UserWithPelangganResponse,
    summary="Get Profil User",
    description="Mendapatkan data profil user yang sedang login beserta data pelanggan.",
)
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Mendapatkan profil user yang sedang login.

    **Autentikasi diperlukan**: Bearer Token (JWT)
    """
    pelanggan_info = None
    nama = None
    hp = None
    balance = None
    if current_user.pelanggan:
        pelanggan_info = PelangganInfo(
            id_pelanggan=current_user.pelanggan.id_pelanggan,
            nm_pelanggan=current_user.pelanggan.nm_pelanggan,
            nik_ktp=current_user.pelanggan.nik_ktp,
            hp=current_user.pelanggan.hp,
            alamat_ktp=current_user.pelanggan.alamat_ktp,
        )
        nama = current_user.pelanggan.nm_pelanggan
        hp = current_user.pelanggan.hp
        simpanan = get_or_create_simpanan(db, current_user.pelanggan.id_pelanggan)
        balance = simpanan.nominal_uang_dimiliki

    return UserWithPelangganResponse(
        id_user=current_user.id_user,
        id_pelanggan=current_user.id_pelanggan,
        username=current_user.username,
        email=current_user.email,
        role=current_user.role,
        nama=nama,
        hp=hp,
        balance=balance,
        pelanggan=pelanggan_info,
    )
