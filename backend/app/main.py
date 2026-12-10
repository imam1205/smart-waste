from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

# Routers
from app.routers.auth import router as auth_router
from app.routers.pelanggan import router as pelanggan_router
from app.routers.usaha import router as usaha_router
from app.routers.sotran_minyak import router as sotran_minyak_router
from app.routers.tarik_dana import router as tarik_dana_router
from app.routers.harga_minyak import router as harga_minyak_router
from app.routers.simpanan_minyak_pelanggan import router as simpanan_router
from app.routers.admin_device import router as admin_device_router
from app.routers.qr_code import router as qr_code_router

from contextlib import asynccontextmanager
from app.core.database import engine, Base
from app.services.mqtt_service import start_mqtt, stop_mqtt

# Import semua model agar SQLAlchemy mengenali tabel
from app.models import (
    Pelanggan,
    User,
    Usaha,
    SotoranMinyak,
    TarikDana,
    HargaMinyak,
    SimpananMinyakPelanggan,
    Device,
    QRToken,
)

Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start MQTT client background worker
    start_mqtt()
    yield
    # Shutdown: Stop MQTT client
    stop_mqtt()


app = FastAPI(title="Smart Waste API", lifespan=lifespan)

# ── CORS fix ─────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "*",
        "http://localhost:5173",   # mobile user
        "http://localhost:5174",   # admin web
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost",        # capacitor webview (browser)
        "https://localhost",       # capacitor android (androidScheme https)
        "capacitor://localhost",   # capacitor android (lama)
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Include all routers ──────────────────────────────────
app.include_router(auth_router)
app.include_router(pelanggan_router)
app.include_router(usaha_router)
app.include_router(sotran_minyak_router)
app.include_router(tarik_dana_router)
app.include_router(harga_minyak_router)
app.include_router(simpanan_router)
app.include_router(admin_device_router)
app.include_router(qr_code_router)


@app.get("/")
def root():
    return {"message": "Smart Waste API running"}