"""Script untuk seed data pelanggan sample."""
from datetime import datetime, date, time, timedelta
import sys
import os

sys.path.append(os.path.dirname(__file__))

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.core.database import SessionLocal
from app.models.pelanggan import Pelanggan
from app.models.user import User
from app.models.sotran_minyak import SotoranMinyak
from app.models.simpanan_minyak_pelanggan import SimpananMinyakPelanggan
from app.models.harga_minyak import HargaMinyak
from app.core.security import hash_password


def seed_data():
    db = SessionLocal()
    try:
        # Cek apakah sudah ada user pelanggan
        user = db.query(User).filter(User.email == "user@example.com").first()
        if not user:
            print("Creating dummy pelanggan + user...")

            # Buat pelanggan
            pelanggan = Pelanggan(
                nm_pelanggan="User Biasa",
                nik_ktp="3201234567890001",
                hp="081234567890",
                alamat_ktp="Jl. Contoh No. 1",
            )
            db.add(pelanggan)
            db.flush()

            # Buat user
            user = User(
                id_pelanggan=pelanggan.id_pelanggan,
                username="user1",
                password=hash_password("password123"),
                email="user@example.com",
                role="pelanggan",
            )
            db.add(user)

            # Buat simpanan minyak pelanggan
            simpanan = SimpananMinyakPelanggan(
                id_pelanggan=pelanggan.id_pelanggan,
                nominal_uang_dimiliki=0.0,
                total_stor_minyak=0.0,
                total_tarik_uang_dimiki=0.0,
            )
            db.add(simpanan)
            db.commit()
            db.refresh(pelanggan)
        else:
            print(f"Found existing user: {user.email}")
            pelanggan = user.pelanggan
            simpanan = db.query(SimpananMinyakPelanggan).filter(
                SimpananMinyakPelanggan.id_pelanggan == pelanggan.id_pelanggan
            ).first()

        # Ambil harga minyak
        harga = db.query(HargaMinyak).order_by(HargaMinyak.id_harga_minyak.desc()).first()
        harga_per_satuan = harga.harga_minyak if harga else 6000.0

        # Seed 5 setoran minyak (10 liter/minggu)
        print("Seeding setoran minyak...")
        now = datetime.now()
        total_qty = 0.0
        total_harga = 0.0

        for i in range(5):
            tgl = (now - timedelta(weeks=(4 - i))).date()
            qty = 10000.0  # 10 liter dalam gram
            harga_total = qty * harga_per_satuan

            setoran = SotoranMinyak(
                id_pelanggan=pelanggan.id_pelanggan,
                tgl_setoran_minyak=tgl,
                jam_storan_minyak=time(9, 0, 0),
                qty_stor=qty,
                harga_storan_minyak=harga_total,
            )
            db.add(setoran)
            total_qty += qty
            total_harga += harga_total

        # Update simpanan
        simpanan.total_stor_minyak += total_qty
        simpanan.nominal_uang_dimiliki += total_harga

        db.commit()
        print(f"Successfully added 50 liters for pelanggan {pelanggan.nm_pelanggan}!")
        print(f"Saldo: Rp{simpanan.nominal_uang_dimiliki:,.0f}")

    except Exception as e:
        db.rollback()
        print("Error:", e)
        import traceback
        traceback.print_exc()
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
