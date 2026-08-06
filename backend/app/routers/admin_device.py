from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.device import Device, DeviceStatus
from app.models.user import User

router = APIRouter(prefix="/admin/device", tags=["Admin Device"])


# ── Schemas ──────────────────────────────────────────────
class DeviceResponse(BaseModel):
    id: int
    name: str
    location: Optional[str]
    current_weight: float
    capacity: float
    fill_percentage: float
    status: str
    is_full: bool
    last_updated: Optional[str]

    class Config:
        from_attributes = True


class DeviceUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    capacity: Optional[float] = None


# ── Helper ───────────────────────────────────────────────
def require_admin(current_user: User):
    """Pastikan user yang login adalah admin."""
    if current_user.role != "admin":
        raise HTTPException(403, "Hanya admin yang bisa mengakses")


def get_or_create_device(db: Session) -> Device:
    """Pastikan selalu ada 1 device di database."""
    device = db.query(Device).first()
    if not device:
        device = Device(
            name="Perangkat Utama",
            location="Lokasi Belum Diset",
            current_weight=0.0,
            capacity=16000.0,
            status=DeviceStatus.normal,
        )
        db.add(device)
        db.commit()
        db.refresh(device)
    return device


def format_device(device: Device) -> dict:
    return {
        "id": device.id,
        "name": device.name,
        "location": device.location,
        "current_weight": device.current_weight,
        "capacity": device.capacity,
        "fill_percentage": device.fill_percentage,
        "status": device.status.value,
        "is_full": device.is_full,
        "last_updated": device.last_updated.isoformat() if device.last_updated else None,
    }


# ── Endpoints ────────────────────────────────────────────
@router.get("/status")
def get_device_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Ambil status terkini perangkat IoT dan penampung minyak."""
    require_admin(current_user)
    device = get_or_create_device(db)
    return format_device(device)


@router.post("/reset-container")
def reset_container(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Admin menekan tombol ini setelah mengganti jeriken/penampung.
    Reset berat ke 0 dan status kembali ke normal.
    """
    require_admin(current_user)
    device = get_or_create_device(db)

    device.current_weight = 0.0
    device.status = DeviceStatus.normal
    db.commit()
    db.refresh(device)

    return {
        "message": "Penampung berhasil direset. Status kembali normal.",
        "device": format_device(device)
    }


@router.patch("/settings")
def update_device_settings(
    data: DeviceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update nama, lokasi, atau kapasitas perangkat."""
    require_admin(current_user)
    device = get_or_create_device(db)

    if data.name is not None:
        device.name = data.name
    if data.location is not None:
        device.location = data.location
    if data.capacity is not None:
        if data.capacity <= 0:
            raise HTTPException(400, "Kapasitas harus lebih dari 0")
        device.capacity = data.capacity

    db.commit()
    db.refresh(device)
    return {"message": "Pengaturan disimpan", "device": format_device(device)}
