from datetime import datetime

from pydantic import BaseModel, Field


class DepositCreate(BaseModel):
    """Schema request untuk menyelesaikan deposit dari perangkat IoT."""

    user_id: int = Field(..., description="ID user pemilik QR token")
    qr_token_id: int = Field(..., description="ID QR token yang digunakan")
    weight: float = Field(
        ...,
        gt=0,
        description="Berat minyak jelantah dalam gram (harus > 0)",
        examples=[500.0],
    )


class DepositResponse(BaseModel):
    """Schema response setelah deposit berhasil dicatat."""

    id: int
    user_id: int
    weight: float
    reward_amount: float
    created_at: datetime

    class Config:
        from_attributes = True


class DepositCompleteResponse(BaseModel):
    """Schema response lengkap setelah proses deposit selesai."""

    success: bool
    message: str
    deposit: DepositResponse
    new_balance: float
