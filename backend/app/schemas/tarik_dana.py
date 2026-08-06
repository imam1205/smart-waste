from datetime import date, time
from typing import Optional

from pydantic import BaseModel, Field


class TarikDanaCreate(BaseModel):
    """Schema request untuk tarik dana."""

    nominal_tarik_dana: float = Field(
        ..., gt=0, description="Nominal uang yang ingin ditarik", examples=[50000.0]
    )
    qty_tarik_dana: Optional[float] = Field(
        None, description="Jumlah/quantity penarikan"
    )


class TarikDanaResponse(BaseModel):
    """Schema response setelah tarik dana dicatat."""

    id_tarik_dana: int
    id_pelanggan: int
    tgl_tarik_dana: date
    waktu_tarik_dana: time
    qty_tarik_dana: Optional[float] = None
    nominal_tarik_dana: float

    class Config:
        from_attributes = True


class TarikDanaCompleteResponse(BaseModel):
    """Schema response lengkap setelah tarik dana."""

    success: bool
    message: str
    tarik_dana: TarikDanaResponse
    sisa_saldo: float
