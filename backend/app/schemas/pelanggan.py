from typing import Optional

from pydantic import BaseModel, Field


class PelangganCreate(BaseModel):
    """Schema untuk membuat pelanggan baru."""

    nm_pelanggan: str = Field(..., min_length=2, max_length=255, examples=["Budi Santoso"])
    nik_ktp: Optional[str] = Field(None, max_length=255, examples=["3201234567890001"])
    hp: Optional[str] = Field(None, max_length=255, examples=["081234567890"])
    alamat_ktp: Optional[str] = Field(None, max_length=255, examples=["Jl. Merdeka No. 1"])


class PelangganUpdate(BaseModel):
    """Schema untuk update data pelanggan."""

    nm_pelanggan: Optional[str] = Field(None, min_length=2, max_length=255)
    nik_ktp: Optional[str] = Field(None, max_length=255)
    hp: Optional[str] = Field(None, max_length=255)
    alamat_ktp: Optional[str] = Field(None, max_length=255)


class PelangganResponse(BaseModel):
    """Schema response data pelanggan."""

    id_pelanggan: int
    nm_pelanggan: str
    nik_ktp: Optional[str] = None
    hp: Optional[str] = None
    alamat_ktp: Optional[str] = None

    class Config:
        from_attributes = True


class PelangganQRResponse(BaseModel):
    """Schema response QR code pelanggan (berisi id_pelanggan)."""

    id_pelanggan: int
    nm_pelanggan: str
    message: str = "Gunakan id_pelanggan sebagai isi QR code"
