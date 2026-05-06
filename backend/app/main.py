from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import engine, Base
from app.routers import auth, qr, iot

# Import semua models agar SQLAlchemy mengenali tabel-tabel
from app.models import User, QRToken, Deposit  # noqa: F401

# ─── Buat tabel di database ───────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

# ─── FastAPI Application ──────────────────────────────────────────────────────
app = FastAPI(
    title="🛢️ Smart Waste Management - Minyak Jelantah",
    description="""
## Sistem Manajemen Limbah Minyak Jelantah Berbasis IoT

Backend API untuk sistem pengelolaan limbah minyak jelantah secara otomatis
menggunakan mesin deposit berbasis **ESP32/Raspberry Pi**.

### Fitur Utama:
- 🔐 **Autentikasi**: Registrasi & login pengguna dengan JWT
- 📱 **QR Code**: Generate token QR sekali pakai untuk proses deposit
- 🤖 **Integrasi IoT**: Validasi QR & pencatatan deposit dari mesin otomatis
- 💰 **Insentif Digital**: Konversi berat minyak menjadi saldo (1 gram = Rp10)

### Alur Penggunaan:
1. User **register/login** via aplikasi mobile
2. User **generate QR code** dari aplikasi
3. User **scan QR** di mesin deposit
4. Mesin **validasi QR** ke backend
5. Mesin **timbang minyak** dan kirim data ke backend
6. Backend **hitung insentif** dan update saldo user
    """,
    version="1.0.0",
    contact={
        "name": "Smart Waste Team",
        "email": "support@smartwaste.id",
    },
    license_info={
        "name": "MIT License",
    },
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS Middleware (untuk React JS frontend) ────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Dalam produksi, ganti dengan domain spesifik
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Include Routers ──────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(qr.router)
app.include_router(iot.router)


# ─── Root Endpoint ────────────────────────────────────────────────────────────
@app.get(
    "/",
    tags=["Root"],
    summary="Health Check",
    description="Endpoint untuk memeriksa apakah API server berjalan dengan baik.",
)
def root():
    """Health check endpoint."""
    return {
        "status": "running",
        "message": "🛢️ Smart Waste Management API is running!",
        "docs": "/docs",
        "version": "1.0.0",
    }
