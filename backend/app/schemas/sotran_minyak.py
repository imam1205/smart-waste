from datetime import date, time, datetime
from typing import Optional

from pydantic import BaseModel, Field, computed_field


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

    @computed_field
    @property
    def weight(self) -> float:
        """Berat setoran dalam gram (nama field yang dipakai frontend)."""
        return self.qty_stor

    @computed_field
    @property
    def reward_amount(self) -> float:
        """Nilai reward setoran dalam Rupiah (nama field frontend)."""
        return self.harga_storan_minyak

    @computed_field
    @property
    def created_at(self) -> str:
        """Timestamp setoran gabungan tanggal+jam (ISO, field frontend)."""
        return datetime.combine(
            self.tgl_setoran_minyak, self.jam_storan_minyak
        ).isoformat()


class SotoranMinyakCompleteResponse(BaseModel):
    """Schema response lengkap setelah proses setoran selesai."""

    success: bool
    message: str
    setoran: SotoranMinyakResponse
    saldo_baru: float
