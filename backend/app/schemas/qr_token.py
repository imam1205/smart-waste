from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class QRTokenResponse(BaseModel):
    """Schema response setelah generate QR token."""

    id: int
    token: str
    status: str
    created_at: datetime
    expired_at: datetime

    class Config:
        from_attributes = True


class QRValidateRequest(BaseModel):
    """Schema request validasi QR token dari perangkat IoT (ESP32/RPi)."""

    token: str = Field(
        ...,
        description="UUID token dari QR code yang di-scan",
        examples=["550e8400-e29b-41d4-a716-446655440000"],
    )


class QRValidateResponse(BaseModel):
    """Schema response hasil validasi QR token."""

    valid: bool
    user_id: Optional[int] = None
    message: str
