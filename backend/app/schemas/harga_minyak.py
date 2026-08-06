from typing import Optional

from pydantic import BaseModel, Field


class HargaMinyakCreate(BaseModel):
    """Schema untuk set harga minyak baru."""

    harga_minyak: float = Field(..., gt=0, description="Harga minyak per satuan", examples=[6000.0])


class HargaMinyakUpdate(BaseModel):
    """Schema untuk update harga minyak."""

    harga_minyak: float = Field(..., gt=0)


class HargaMinyakResponse(BaseModel):
    """Schema response data harga minyak."""

    id_harga_minyak: int
    harga_minyak: float

    class Config:
        from_attributes = True
