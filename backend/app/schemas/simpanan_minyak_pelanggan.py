from typing import Optional

from pydantic import BaseModel


class SimpananMinyakPelangganResponse(BaseModel):
    """Schema response ringkasan simpanan minyak pelanggan."""

    id_simpanan_minyak_pelanggan: int
    id_pelanggan: int
    nominal_uang_dimiliki: float
    total_stor_minyak: float
    total_tarik_uang_dimiki: float

    class Config:
        from_attributes = True
