from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    """Schema untuk registrasi user baru (pelanggan)."""

    username: str = Field(..., min_length=3, max_length=255, examples=["budi123"])
    email: EmailStr = Field(..., examples=["budi@example.com"])
    password: str = Field(..., min_length=6, max_length=100, examples=["password123"])
    # Data pelanggan (dibuat bersamaan)
    nm_pelanggan: str = Field(..., min_length=2, max_length=255, examples=["Budi Santoso"])
    nik_ktp: Optional[str] = Field(None, max_length=255, examples=["3201234567890001"])
    hp: Optional[str] = Field(None, max_length=255, examples=["081234567890"])
    alamat_ktp: Optional[str] = Field(None, max_length=255, examples=["Jl. Merdeka No. 1"])


class UserLogin(BaseModel):
    """Schema untuk login user."""

    email: EmailStr = Field(..., examples=["budi@example.com"])
    password: str = Field(..., examples=["password123"])


class UserResponse(BaseModel):
    """Schema response data user (tanpa password)."""

    id_user: int
    id_pelanggan: Optional[int] = None
    username: str
    email: str
    role: str

    class Config:
        from_attributes = True


class UserWithPelangganResponse(BaseModel):
    """Schema response data user lengkap dengan data pelanggan."""

    id_user: int
    id_pelanggan: Optional[int] = None
    username: str
    email: str
    role: str
    nama: Optional[str] = None
    hp: Optional[str] = None
    balance: Optional[float] = None
    pelanggan: Optional["PelangganInfo"] = None

    class Config:
        from_attributes = True


class PelangganInfo(BaseModel):
    """Info pelanggan yang disertakan dalam response user."""

    id_pelanggan: int
    nm_pelanggan: str
    nik_ktp: Optional[str] = None
    hp: Optional[str] = None
    alamat_ktp: Optional[str] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    """Schema response JWT token setelah login."""

    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Schema payload data di dalam JWT token."""

    email: Optional[str] = None


class MessageResponse(BaseModel):
    """Schema response pesan umum."""

    message: str
