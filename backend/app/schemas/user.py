from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    """Schema untuk registrasi user baru."""

    nama: str = Field(..., min_length=2, max_length=100, examples=["Budi Santoso"])
    email: EmailStr = Field(..., examples=["budi@example.com"])
    password: str = Field(..., min_length=6, max_length=100, examples=["password123"])


class UserLogin(BaseModel):
    """Schema untuk login user."""

    email: EmailStr = Field(..., examples=["budi@example.com"])
    password: str = Field(..., examples=["password123"])


class UserResponse(BaseModel):
    """Schema response data user (tanpa password)."""

    id: int
    nama: str
    email: str
    balance: float
    created_at: datetime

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
