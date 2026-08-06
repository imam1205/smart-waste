from typing import Optional

from pydantic import BaseModel, Field


class UsahaCreate(BaseModel):
    """Schema untuk membuat data usaha baru."""

    nm_usaha: str = Field(..., min_length=2, max_length=255, examples=["Warung Sari Rasa"])
    alamat_usaha: Optional[str] = Field(None, max_length=255, examples=["Jl. Sudirman No. 10"])


class UsahaUpdate(BaseModel):
    """Schema untuk update data usaha."""

    nm_usaha: Optional[str] = Field(None, min_length=2, max_length=255)
    alamat_usaha: Optional[str] = Field(None, max_length=255)


class UsahaResponse(BaseModel):
    """Schema response data usaha."""

    id_usaha: int
    id_pelanggan: int
    nm_usaha: str
    alamat_usaha: Optional[str] = None

    class Config:
        from_attributes = True
