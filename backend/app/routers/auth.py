from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.core.security import verify_password, create_access_token
from app.crud.user import get_user_by_email, create_user
from app.schemas.user import UserCreate, UserLogin, UserResponse, Token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrasi User Baru",
    description="Membuat akun user baru dengan nama, email, dan password. "
    "Email harus unik dan belum pernah terdaftar sebelumnya.",
)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Registrasi user baru.
    
    - **nama**: Nama lengkap user (min 2 karakter)
    - **email**: Email valid dan unik
    - **password**: Password minimal 6 karakter
    """
    # Cek apakah email sudah terdaftar
    existing_user = get_user_by_email(db, email=user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email sudah terdaftar",
        )

    # Buat user baru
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
    
    - **email**: Email yang sudah terdaftar
    - **password**: Password yang benar
    
    Returns JWT access token yang berlaku selama waktu yang dikonfigurasi.
    """
    # Cari user berdasarkan email
    user = get_user_by_email(db, email=user_data.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verifikasi password
    if not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Buat JWT token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=access_token_expires,
    )

    return Token(access_token=access_token, token_type="bearer")
