# smart-waste

Sistem backend untuk manajemen limbah minyak jelantah berbasis IoT, dibangun dengan FastAPI, PostgreSQL/MySQL, SQLAlchemy, dan JWT authentication.

Backend ini memfasilitasi pengguna untuk menyetorkan minyak jelantah melalui mesin otomatis berbasis ESP32/Raspberry Pi dan mendapatkan insentif saldo digital.

## Fitur
- **Autentikasi**: Registrasi & login pengguna dengan JWT.
- **QR Code**: Generate token QR sekali pakai untuk proses deposit.
- **Integrasi IoT**: Validasi QR & pencatatan deposit dari mesin otomatis.
- **Insentif Digital**: Konversi berat minyak menjadi saldo (1 gram = Rp10).

## Tech Stack
- **Framework**: FastAPI
- **Database**: MySQL dengan SQLAlchemy ORM
- **Validasi Data**: Pydantic
- **Security**: OAuth2 dengan JWT

## Instalasi

1. Clone repository:
   ```bash
   git clone https://github.com/imam1205/smart-waste.git
   cd smart-waste/backend
   ```
2. Buat virtual environment dan install dependencies:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
3. Konfigurasi file `.env` dengan database Anda.
4. Jalankan aplikasi:
   ```bash
   uvicorn app.main:app --reload
   ```
5. Akses dokumentasi Swagger di `http://localhost:8000/docs`
