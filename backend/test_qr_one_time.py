import os
import unittest
from datetime import timedelta

# Set temporary SQLite database for testing
TEST_DB = "test_qr.db"
if os.path.exists(TEST_DB):
    os.remove(TEST_DB)
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB}"

from fastapi.testclient import TestClient
from app.core.database import Base, engine, SessionLocal
from app.core.security import get_current_user
from app.main import app
from app.models.user import User
from app.models.pelanggan import Pelanggan
from app.models.qr_token import QRToken

client = TestClient(app)


class TestQROneTime(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        # Seed test customer and user
        pelanggan = Pelanggan(
            id_pelanggan=1,
            nm_pelanggan="Budi Santoso",
            nik_ktp="3201123456789001",
            hp="081234567890",
            alamat_ktp="Jl. Merdeka No. 10",
        )
        db.add(pelanggan)
        db.commit()
        db.refresh(pelanggan)

        user = User(
            id_user=1,
            id_pelanggan=pelanggan.id_pelanggan,
            username="budisantoso",
            password="hashedpassword",
            email="budi@example.com",
            role="pelanggan",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        cls.test_user = user
        db.close()

    @classmethod
    def tearDownClass(cls):
        if os.path.exists(TEST_DB):
            os.remove(TEST_DB)

    def setUp(self):
        # Override get_current_user to return our test_user
        app.dependency_overrides[get_current_user] = lambda: self.test_user

    def test_one_time_qr_flow(self):
        # 1. Generate QR Token
        response_gen = client.get("/qr/generate")
        self.assertEqual(response_gen.status_code, 200)
        data_gen = response_gen.json()
        self.assertIn("token", data_gen)
        token = data_gen["token"]
        self.assertIsInstance(token, str)

        # Cek DB record
        db = SessionLocal()
        qr_count = db.query(QRToken).filter(QRToken.id_user == self.test_user.id_user).count()
        self.assertGreater(qr_count, 0)
        db.close()

        # 2. Scan QR Token Pertama Kali (Harus SUKSES)
        response_scan_1 = client.post("/qr/scan", json={"token": token})
        self.assertEqual(response_scan_1.status_code, 200)
        data_scan_1 = response_scan_1.json()
        self.assertEqual(data_scan_1["status"], "success")
        self.assertEqual(data_scan_1["user_email"], "budi@example.com")
        self.assertIn("Buka penutup", data_scan_1["message"])

        # Cek DB record bahwa is_used sudah True
        db = SessionLocal()
        used_tokens = db.query(QRToken).filter(QRToken.id_user == self.test_user.id_user, QRToken.is_used == True).all()
        self.assertGreater(len(used_tokens), 0)
        db.close()

        # 3. Scan QR Token yang SAMA untuk Kedua Kalinya (Harus GAGAL / DITOLAK)
        response_scan_2 = client.post("/qr/scan", json={"token": token})
        self.assertEqual(response_scan_2.status_code, 400)
        data_scan_2 = response_scan_2.json()
        self.assertIn("sudah pernah digunakan", data_scan_2["detail"])

        # 4. Scan QR Token yang SAMA untuk Ketiga Kalinya (Tetap GAGAL)
        response_scan_3 = client.post("/qr/scan", json={"token": token})
        self.assertEqual(response_scan_3.status_code, 400)
        data_scan_3 = response_scan_3.json()
        self.assertIn("sudah pernah digunakan", data_scan_3["detail"])

    def test_invalid_token(self):
        # Scan token sembarangan / invalid
        response_invalid = client.post("/qr/scan", json={"token": "invalid.jwt.token"})
        self.assertEqual(response_invalid.status_code, 401)

    def test_new_qr_after_used(self):
        # Generate token baru setelah token lama hangus
        res_1 = client.get("/qr/generate")
        token_1 = res_1.json()["token"]

        # Scan token baru pertama kali -> berhasil
        scan_res = client.post("/qr/scan", json={"token": token_1})
        self.assertEqual(scan_res.status_code, 200)

        # Generate token kedua -> harus berhasil
        res_2 = client.get("/qr/generate")
        token_2 = res_2.json()["token"]
        self.assertNotEqual(token_1, token_2)

        # Scan token kedua -> berhasil
        scan_res_2 = client.post("/qr/scan", json={"token": token_2})
        self.assertEqual(scan_res_2.status_code, 200)

        # Scan lagi token kedua -> ditolak
        scan_res_3 = client.post("/qr/scan", json={"token": token_2})
        self.assertEqual(scan_res_3.status_code, 400)


if __name__ == "__main__":
    unittest.main()
