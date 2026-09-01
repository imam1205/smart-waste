"""
app/routers/sotran_minyak.py
Endpoint setoran minyak jelantah.
Termasuk endpoint scan IoT yang menerima id_pelanggan dari QR code.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.database import get_db
from app.core.security import get_current_user
from app.crud.sotran_minyak import (
    create_setoran,
    get_setoran_by_pelanggan,
    get_all_setoran,
    get_harga_minyak_terkini,
)
from app.crud.pelanggan import get_pelanggan_by_id
from app.crud.simpanan_minyak_pelanggan import get_or_create_simpanan
from app.models.user import User
from app.models.device import Device, DeviceStatus
from app.schemas.sotran_minyak import SotoranMinyakResponse

router = APIRouter(prefix="/sotran-minyak", tags=["Setoran Minyak"])


# ── Schema untuk scan IoT ────────────────────────────────────
class ScanSetoranRequest(BaseModel):
    id_pelanggan: int
    weight: float  # gram


# ── Helper ───────────────────────────────────────────────────
def get_device(db: Session) -> Device:
    device = db.query(Device).first()
    if not device:
        device = Device(
            name="Perangkat Utama",
            current_weight=0.0,
            capacity=16000.0,
            status=DeviceStatus.normal,
        )
        db.add(device)
        db.commit()
        db.refresh(device)
    return device


# ── Endpoint: Scan QR & catat setoran (dari mesin IoT) ──────
@router.post("/scan")
def scan_dan_setor(data: ScanSetoranRequest, db: Session = Depends(get_db)):
    """
    Endpoint untuk mesin IoT setelah scan QR code pelanggan.
    Menerima id_pelanggan (dari QR) + berat minyak,
    lalu mencatat setoran dan update saldo pelanggan.
    """
    if data.weight <= 0:
        raise HTTPException(400, "Berat harus lebih dari 0 gram")

    # Validasi pelanggan
    pelanggan = get_pelanggan_by_id(db, data.id_pelanggan)
    if not pelanggan:
        raise HTTPException(404, "Pelanggan tidak ditemukan")

    # Cek harga minyak
    harga = get_harga_minyak_terkini(db)
    if harga <= 0:
        raise HTTPException(500, "Harga minyak belum diset. Hubungi admin.")

    # Catat setoran (otomatis update simpanan)
    setoran = create_setoran(db, data.id_pelanggan, data.weight)

    # Update berat kumulatif di device
    device = get_device(db)
    device.current_weight += data.weight
    if device.current_weight >= device.capacity:
        device.current_weight = min(device.current_weight, device.capacity)
        device.status = DeviceStatus.penuh
    else:
        device.status = DeviceStatus.normal
    db.commit()
    db.refresh(device)

    # Ambil saldo terkini
    simpanan = get_or_create_simpanan(db, data.id_pelanggan)

    return {
        "message": "Setoran minyak berhasil dicatat",
        "setoran": {
            "id_storan_minyak": setoran.id_storan_minyak,
            "qty_stor": setoran.qty_stor,
            "harga_storan_minyak": setoran.harga_storan_minyak,
            "tgl_setoran_minyak": str(setoran.tgl_setoran_minyak),
        },
        "pelanggan": pelanggan.nm_pelanggan,
        "saldo_baru": simpanan.nominal_uang_dimiliki,
        "device_status": device.status.value,
        "device_fill_percentage": device.fill_percentage,
        "container_full": device.is_full,
    }


# ── Endpoint: Validasi QR (cek pelanggan) ────────────────────
@router.post("/validate-qr")
def validate_qr(data: ScanSetoranRequest, db: Session = Depends(get_db)):
    """
    Validasi QR code sebelum proses setoran.
    Mesin IoT panggil ini dulu untuk memastikan pelanggan valid.
    """
    pelanggan = get_pelanggan_by_id(db, data.id_pelanggan)
    if not pelanggan:
        raise HTTPException(404, "Pelanggan tidak ditemukan")

    return {
        "valid": True,
        "id_pelanggan": pelanggan.id_pelanggan,
        "nm_pelanggan": pelanggan.nm_pelanggan,
        "message": "QR valid, silakan timbang minyak",
    }


# ── Endpoint: Riwayat setoran pelanggan ──────────────────────
@router.get(
    "/my",
    response_model=list[SotoranMinyakResponse],
    summary="Riwayat Setoran Saya",
)
def get_my_setoran(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Ambil riwayat setoran minyak milik pelanggan yang login."""
    if not current_user.id_pelanggan:
        raise HTTPException(403, "Akun ini bukan pelanggan")
    return get_setoran_by_pelanggan(db, current_user.id_pelanggan)


# ── Endpoint: Semua setoran (admin) ──────────────────────────
@router.get(
    "/",
    response_model=list[SotoranMinyakResponse],
    summary="Semua Setoran (Admin)",
)
def get_all_setoran_admin(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Ambil semua data setoran. Admin-only."""
    if current_user.role != "admin":
        raise HTTPException(403, "Hanya admin yang bisa mengakses")
    return get_all_setoran(db, skip=skip, limit=limit)


# ── Endpoint: Device status (publik untuk IoT) ───────────────
@router.get("/device-status")
def device_status_public(db: Session = Depends(get_db)):
    """
    Endpoint publik (tanpa auth) untuk IoT device
    mengecek apakah penampung masih bisa menerima minyak.
    """
    device = get_device(db)
    return {
        "status": device.status.value,
        "current_weight": device.current_weight,
        "capacity": device.capacity,
        "fill_percentage": device.fill_percentage,
        "can_accept": not device.is_full,
    }


# ── Endpoint: Live Scale Telemetry (Dari MQTT ESP32-S3) ───────
@router.get("/live-scale/{device_id}", summary="Ambil Berat Realtime dari Sensor ESP32")
def get_live_scale_by_device(device_id: str):
    """
    Mengambil data berat realtime terkini yang diterima
    oleh backend dari MQTT Broker untuk ESP32 tertentu.
    """
    from app.services.mqtt_service import get_device_scale
    return get_device_scale(device_id)


@router.get("/live-scale", summary="Ambil Semua Berat Realtime")
def get_all_live_scales():
    """Mengambil status timbangan realtime semua alat ESP32."""
    from app.services.mqtt_service import get_all_scales
    return get_all_scales()

