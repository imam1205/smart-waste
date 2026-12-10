"""
Script untuk membuat ulang database smart_waste dari awal.
Menghapus database lama, membuat yang baru, semua tabel, dan data awal.

Jalankan: python setup_database.py
"""
import pymysql
import bcrypt
import sys
import os
from dotenv import load_dotenv

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

sys.path.append(os.path.dirname(__file__))
load_dotenv()

# ── Konfigurasi database ─────────────────────────────────────────────────────
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", 3306))
DB_USER = os.getenv("DB_USER", "root")
DB_PASS = os.getenv("DB_PASS", "")
DB_NAME = os.getenv("DB_NAME", "smart_waste")

print("=" * 60)
print("  Smart Waste - Database Setup (ERD Baru)")
print("=" * 60)

# ── Step 1: Drop & Create Database ───────────────────────────────────────────
print("\n[1/4] Menghubungkan ke MySQL...")
try:
    conn = pymysql.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASS,
    )
    cursor = conn.cursor()
    print("      ✅ Koneksi MySQL berhasil!")
except Exception as e:
    print(f"      ❌ Gagal koneksi ke MySQL: {e}")
    print(f"\n      Pastikan MySQL berjalan (user: '{DB_USER}', password: '{DB_PASS}')")
    sys.exit(1)

print(f"\n[2/4] Membuat ulang database '{DB_NAME}'...")
try:
    cursor.execute(f"DROP DATABASE IF EXISTS `{DB_NAME}`")
    cursor.execute(f"CREATE DATABASE `{DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    conn.commit()
    print(f"      ✅ Database '{DB_NAME}' berhasil dibuat ulang!")
except Exception as e:
    print(f"      ❌ Gagal membuat database: {e}")
    sys.exit(1)
finally:
    cursor.close()
    conn.close()

# ── Step 2: Buat semua tabel via SQLAlchemy ──────────────────────────────────
print("\n[3/4] Membuat tabel-tabel...")
try:
    from app.core.database import engine, Base

    # Import semua model agar SQLAlchemy mengenali tabel-tabel
    from app.models.pelanggan import Pelanggan
    from app.models.user import User
    from app.models.usaha import Usaha
    from app.models.sotran_minyak import SotoranMinyak
    from app.models.tarik_dana import TarikDana
    from app.models.harga_minyak import HargaMinyak
    from app.models.simpanan_minyak_pelanggan import SimpananMinyakPelanggan
    from app.models.device import Device
    from app.models.qr_token import QRToken

    Base.metadata.create_all(bind=engine)

    # Tampilkan tabel yang dibuat
    from sqlalchemy import inspect
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    for t in tables:
        print(f"      ✅ Tabel '{t}' dibuat")
    print(f"\n      Total: {len(tables)} tabel berhasil dibuat!")
except Exception as e:
    print(f"      ❌ Gagal membuat tabel: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ── Step 3: Insert data awal ─────────────────────────────────────────────────
print("\n[4/4] Memasukkan data awal...")
try:
    from app.core.database import SessionLocal
    db = SessionLocal()

    # Buat admin user (tanpa pelanggan)
    admin_password = "admin123"
    hashed_pw = bcrypt.hashpw(
        admin_password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    admin = User(
        username="admin",
        email="admin@smartwaste.id",
        password=hashed_pw,
        role="admin",
        id_pelanggan=None,
    )
    db.add(admin)
    print("      ✅ Admin user dibuat (username: admin, password: admin123)")

    # Buat device default
    from app.models.device import DeviceStatus
    device = Device(
        name="Perangkat Utama",
        location="Lokasi Default",
        current_weight=0.0,
        capacity=16000.0,
        status=DeviceStatus.normal,
    )
    db.add(device)
    print("      ✅ Device default dibuat (Perangkat Utama, 16kg)")

    # Buat harga minyak default
    harga = HargaMinyak(harga_minyak=6000.0)
    db.add(harga)
    print("      ✅ Harga minyak default dibuat (Rp6.000/satuan)")

    db.commit()
    db.close()
    print("\n      Data awal berhasil dimasukkan!")
except Exception as e:
    print(f"      ❌ Gagal memasukkan data awal: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# ── Selesai ──────────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("  ✅ Setup selesai! Database siap digunakan.")
print("=" * 60)
print(f"""
  Database : {DB_NAME}
  Admin    : username=admin, password=admin123

  Tabel:
    - pelanggan
    - user (login + role)
    - usaha
    - sotran_minyak (setoran minyak)
    - tarik_dana (penarikan)
    - harga_minyak
    - simpanana_minyak_pelanggan (saldo)
    - devices (monitoring penampung)

  Jalankan backend:
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

  Lalu buka:
    - API Docs : http://localhost:8000/docs
    - Web Admin: http://localhost:5174
""")
