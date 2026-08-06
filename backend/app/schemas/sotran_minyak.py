from datetime import date, time
from typing import Optional

from pydantic import BaseModel, Field


class SotoranMinyakCreate(BaseModel):
    """Schema request untuk mencatat setoran minyak (dari IoT scan)."""

    id_pelanggan: int = Field(..., description="ID pelanggan dari QR code")
    qty_stor: float = Field(
        ..., gt=0, description="Jumlah/berat minyak yang disetor", examples=[500.0]
    )


class SotoranMinyakResponse(BaseModel):
    """Schema response setelah setoran dicatat."""

    id_storan_minyak: int
    id_pelanggan: int
    tgl_setoran_minyak: date
    jam_storan_minyak: time
    qty_stor: float
    harga_storan_minyak: float

    class Config:
        from_attributes = True


class SotoranMinyakCompleteResponse(BaseModel):
    """Schema response lengkap setelah proses setoran selesai."""

    success: bool
    message: str
    setoran: SotoranMinyakResponse
    saldo_baru: float
