# Smart Waste — Sistem Manajemen Limbah Minyak Jelantah Berbasis IoT

Smart Waste adalah sistem terpadu untuk mengelola setoran limbah minyak jelantah
dan mengubahnya menjadi saldo reward bagi pelanggan. Sistem menghubungkan
aplikasi mobile pelanggan, panel web admin, mesin kiosk berbasis Raspberry Pi,
sensor timbangan ESP32-S3, serta backend API dan database.

Proyek ini terdiri dari empat komponen utama:

| Komponen | Teknologi | Pengguna | Port default |
|---|---|---|---|
| **Backend API** | FastAPI + SQLAlchemy | Semua komponen | `8000` |
| **Mobile App (Pelanggan)** | React + Vite + Capacitor | Pelanggan | `5173` |
| **Web Admin** | React + Vite | Admin | `5174` |
| **Kiosk IoT** | Python + OpenCV + MQTT + ESP32-S3 | Perangkat | — |

---

## Daftar Isi

1. [Latar Belakang & Tujuan](#latar-belakang--tujuan)
2. [Fitur Utama](#fitur-utama)
3. [Arsitektur Sistem](#arsitektur-sistem)
4. [Teknologi yang Digunakan](#teknologi-yang-digunakan)
5. [Struktur Repositori](#struktur-repositori)
6. [Alur Bisnis Utama](#alur-bisnis-utama)
7. [Diagram Sistem](#diagram-sistem)
8. [Skema Database](#skema-database)
9. [Referensi API](#referensi-api)
10. [Instalasi & Menjalankan](#instalasi--menjalankan)
11. [Konfigurasi Environment](#konfigurasi-environment)
12. [Catatan Implementasi & Batasan](#catatan-implementasi--batasan)
13. [Troubleshooting](#troubleshooting)
14. [Roadmap Pengembangan](#roadmap-pengembangan)

---

## Latar Belakang & Tujuan

Minyak jelantah rumah tangga dan usaha sering dibuang sembarangan sehingga
mencemari lingkungan. Smart Waste menyediakan mesin deposit (kiosk) yang
menerima minyak jelantah, menimbangnya secara otomatis, lalu mengkreditkan
reward ke akun pelanggan. Pelanggan dapat memantau saldo dan riwayat setoran
lewat aplikasi mobile, serta menarik saldo ke e-wallet. Admin memantau kondisi
penampung kiosk dan mengelola perangkat secara real-time.

**Tujuan sistem:**

- Menyediakan kanal resmi pembuangan minyak jelantah yang mudah dan terukur.
- Memberikan insentif (reward saldo) kepada pelanggan yang menyetor.
- Memantau kapasitas penampung kiosk agar tidak meluap.
- Menyediakan data transaksi setoran yang rapi untuk pengelolaan dan pelaporan.

---

## Fitur Utama

### Aplikasi Pelanggan (Mobile)

| Fitur | Deskripsi |
|---|---|
| Registrasi & login | Membuat akun pelanggan dengan username, email, password, nama, dan data KTP opsional. |
| Profil & data usaha | Melihat/mengubah profil pelanggan serta mengelola daftar usaha (nama & alamat). |
| Saldo & statistik | Menampilkan saldo reward, total setoran bulan ini, dan akumulasi setoran. |
| QR setoran sekali pakai | Membuat QR Code berisi JWT ber-`jti` yang berlaku 15 menit dan hanya dapat dipakai satu kali. |
| Setor minyak jelantah | QR dipindai mesin kiosk, katup terbuka, berat dibaca sensor, lalu setoran dicatat otomatis. |
| Riwayat setoran | Daftar transaksi setoran beserta berat dan reward. |
| Tarik saldo | Penarikan saldo ke e-wallet (OVO, GoPay, DANA, ShopeePay, LinkAja) dengan minimal Rp10.000. |
| Mode simulasi | Build khusus demo tanpa perangkat fisik (berat minyak disimulasikan). |

### Web Admin

| Fitur | Deskripsi |
|---|---|
| Login admin | Autentikasi dengan akun ber-role `admin`. |
| Monitoring penampung | Gauge persentase isi, berat saat ini, kapasitas, sisa ruang; polling setiap 15 detik. |
| Notifikasi penuh | Banner peringatan merah dan notifikasi browser ketika penampung penuh (≥100%). |
| Reset penampung | Menyetel berat kembali 0 dan status normal setelah jeriken diganti. |
| Pengaturan perangkat | Mengubah nama, lokasi, dan kapasitas maksimal perangkat. |
| Laporan deposit | Tabel dan kartu statistik deposit dengan filter tanggal (endpoint masih dalam pengembangan, lihat [catatan](#catatan-implementasi--batasan)). |

### Kiosk IoT (Raspberry Pi + ESP32-S3)

| Fitur | Deskripsi |
|---|---|
| Pemindaian QR | Kamera Raspberry Pi membaca QR pelanggan dan memvalidasi token ke backend. |
| Buka katup | Katup penampung dibuka setelah token valid dan belum pernah dipakai. |
| Timbangan real-time | Berat dari load cell ESP32-S3 dikirim melalui MQTT dan dipantau hingga stabil. |
| Pencatatan setoran | Kiosk memanggil endpoint setoran setelah berat stabil; backend menghitung reward dan memperbarui saldo. |

---

## Arsitektur Sistem

```mermaid
flowchart LR
    subgraph Klien
        Mobile["Aplikasi Mobile<br/>(Pelanggan)"]
        Admin["Web Admin<br/>(React + Vite)"]
    end

    subgraph Kiosk["Kiosk IoT"]
        Pi["Raspberry Pi<br/>QR scanner + program kiosk"]
        ESP["ESP32-S3<br/>Sensor load cell"]
        Broker[("MQTT Broker<br/>Mosquitto")]
    end

    API["Backend API<br/>FastAPI + SQLAlchemy"]
    DB[("Database<br/>MySQL")]
    Xendit["Xendit API<br/>(modul tersedia, belum aktif)"]

    Mobile -->|"HTTPS + JWT"| API
    Admin -->|"HTTPS + JWT"| API
    Pi -->|"HTTP REST"| API
    ESP -->|"publish loadcell/#"| Broker
    Broker -->|"subscribe loadcell/#"| API
    Pi -->|"subscribe data berat"| Broker
    API --> DB
    API -.-> Xendit
```

**Pola komunikasi:**

- **REST API + JWT** untuk aplikasi mobile, web admin, dan kiosk.
- **MQTT** untuk telemetri timbangan dari ESP32-S3 ke backend dan kiosk.
- **Polling** di aplikasi mobile untuk mendeteksi QR yang sudah dipindai dan
  setoran baru yang dibuat oleh mesin kiosk.
- **SQLAlchemy ORM** sebagai lapisan akses database MySQL.

---

## Teknologi yang Digunakan

### Backend

- Python 3.11+ (diuji pada Python 3.14)
- FastAPI 0.136, Uvicorn, Starlette
- SQLAlchemy 2.0 + PyMySQL (MySQL 8)
- Pydantic v2 + email-validator
- `python-jose` (JWT) + `bcrypt` (hash password)
- `paho-mqtt` untuk integrasi broker Mosquitto
- `httpx` untuk integrasi Xendit
- `qrcode` + `pillow` (utilitas QR di root proyek)

### Frontend Mobile

- React 19 + Vite 8
- React Router 7
- `qrcode.react` untuk render QR
- `lucide-react` untuk ikon
- `react-hot-toast` untuk notifikasi
- Capacitor 8 (Android)

### Web Admin

- React 19 + Vite 6
- Styling inline/CSS modules sederhana (tanpa framework UI)

### Kiosk IoT

- Raspberry Pi + kamera
- Python: OpenCV, pyzbar, paho-mqtt, requests, numpy
- ESP32-S3 + load cell
- Mosquitto MQTT broker

---

## Struktur Repositori

```text
smart-waste/
├── backend/
│   ├── app/
│   │   ├── core/                 # konfigurasi, database, security (JWT, bcrypt)
│   │   ├── crud/                 # operasi database (user, setoran, tarik dana, dll.)
│   │   ├── models/               # model SQLAlchemy (tabel)
│   │   ├── routers/              # endpoint FastAPI per domain
│   │   ├── schemas/              # skema Pydantic (request/response)
│   │   ├── services/             # MQTT service & Xendit service
│   │   └── main.py               # entry point FastAPI + CORS + router
│   ├── create_admin.py           # membuat akun admin default
│   ├── setup_database.py         # drop/create database + tabel + data awal
│   ├── seed_user.py              # seed pelanggan contoh
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── mobile-user/              # aplikasi pelanggan (PWA/APK)
│   │   ├── src/
│   │   │   ├── api/              # service layer pemanggilan API
│   │   │   ├── components/       # komponen UI (BottomNav, dll.)
│   │   │   ├── context/          # AuthContext
│   │   │   └── pages/            # halaman (onboarding, QR, deposit, withdraw, ...)
│   │   ├── android/              # project Android Capacitor
│   │   ├── .env.simulation       # konfigurasi build mode simulasi
│   │   ├── .env.production       # konfigurasi build mode produksi
│   │   └── build_android_apk.ps1 # build 2 APK sekaligus
│   └── web-admin/                # panel admin
│       ├── App.jsx               # seluruh UI admin (login, monitoring, deposit)
│       └── vite.config.js        # proxy /admin & /iot ke backend
├── raspberry_pi/
│   ├── smart_waste_pi.py         # program kiosk: QR + MQTT + setoran
│   ├── .env.example
│   └── README.md                 # panduan kiosk
├── docs/
│   └── diagrams/                 # sumber PlantUML + hasil render PNG
├── builds/                       # APK simulasi & produksi
├── smart_waste.sql               # dump skema + data contoh MySQL
├── start_all.sh                  # menjalankan backend + 2 frontend (bash)
├── set_ngrok_url.ps1             # menyinkronkan URL ngrok ke semua konfigurasi
└── README.md
```

---

## Alur Bisnis Utama

### 1. Setor Minyak Jelantah

1. Pelanggan login lalu membuka halaman **Kode QR**.
2. Aplikasi memanggil `GET /qr/generate`. Backend membuat JWT dengan `jti`
   unik dan menyimpan `QRToken` (`is_used = false`, berlaku 15 menit).
3. QR ditampilkan. Aplikasi melakukan polling `GET /qr/status/{jti}` tiap 2 detik.
4. Pelanggan mengarahkan QR ke kamera mesin kiosk.
5. Raspberry Pi memanggil `POST /qr/scan`. Backend memverifikasi JWT dan `jti`,
   lalu menandai token sebagai terpakai.
6. Katup penampung dibuka dan pelanggan menuangkan minyak.
7. ESP32-S3 mengirim berat ke MQTT broker; backend dan kiosk membaca data tersebut.
8. Setelah berat stabil (±2,5 detik), kiosk memanggil
   `POST /sotran-minyak/scan` dengan `id_pelanggan` dan berat.
9. Backend menghitung reward `(berat gram / 1000) × harga per kg`, menyimpan
   `SotoranMinyak`, memperbarui saldo pelanggan, dan menambah berat `Device`.
10. Aplikasi mendeteksi setoran baru melalui polling `GET /sotran-minyak/my`
    dan menampilkan halaman sukses beserta struk.

### 2. Tarik Saldo ke E-Wallet

1. Pelanggan membuka halaman **Tarik Saldo** (saldo diambil dari `GET /auth/me`).
2. Pelanggan mengisi nominal (minimal Rp10.000), memilih e-wallet, dan nomor HP.
3. Aplikasi memanggil `POST /tarik-dana/request`.
4. Backend memeriksa saldo pada tabel `simpanana_minyak_pelanggan`.
5. Jika cukup: transaksi `TarikDana` dicatat, saldo dikurangi, total penarikan
   ditambah, lalu saldo terbaru dikembalikan.
6. Jika tidak cukup: backend mengembalikan HTTP 400 dan aplikasi menampilkan error.

### 3. Monitoring & Perawatan oleh Admin

1. Admin membuka panel admin dan melakukan autentikasi.
2. Dashboard memanggil `GET /admin/device/status` setiap 15 detik.
3. Backend mengembalikan berat saat ini, kapasitas, `fill_percentage`, dan status.
4. Jika penampung ≥100%, dashboard menampilkan banner merah dan notifikasi browser.
5. Setelah jeriken diganti, admin menekan **Konfirmasi Penampung Diganti**.
6. `POST /admin/device/reset-container` menyetel `current_weight = 0` dan
   `status = normal`.

---

## Diagram Sistem

Seluruh diagram dibuat dengan **PlantUML**. Sumber `.puml` tersedia di
[`docs/diagrams/`](docs/diagrams) sehingga dapat diedit dan dirender ulang.

### 1. Use Case Diagram

Menggambarkan interaksi tiga aktor — **Pelanggan**, **Admin**, dan **Mesin Kiosk
(Raspberry Pi)** — dengan fitur-fitur di dalam sistem.

![Diagram Use Case Smart Waste](docs/diagrams/use_case_diagram.png)

### 2. Class Diagram

Menampilkan model domain (tabel/entitas SQLAlchemy), relasi antar-entitas,
serta lapisan API router dan service yang mengolahnya.

![Diagram Kelas Smart Waste](docs/diagrams/class_diagram.png)

### 3. Activity Diagram — Pelanggan Menyetor Minyak

Alur aktivitas end-to-end mulai dari pembuatan QR, pemindaian di kiosk,
penimbangan oleh sensor, hingga reward masuk ke saldo.

![Diagram Aktivitas Pelanggan Menyetor Minyak](docs/diagrams/activity_user_deposit.png)

### 4. Activity Diagram — Admin Memantau Perangkat

Alur login admin, polling status penampung, penanganan kondisi penuh,
hingga reset penampung setelah jeriken diganti.

![Diagram Aktivitas Admin Memantau Perangkat](docs/diagrams/activity_admin_monitoring.png)

### 5. Sequence Diagram — Setor Minyak (End-to-End)

Interaksi terperinci antara aplikasi mobile, kiosk, backend, database, MQTT
broker, dan sensor ESP32-S3.

![Diagram Sekuens Setor Minyak](docs/diagrams/sequence_user_deposit.png)

### 6. Sequence Diagram — Tarik Saldo

Alur validasi saldo, pencatatan penarikan, dan pembaruan saldo pelanggan.

![Diagram Sekuens Tarik Saldo](docs/diagrams/sequence_user_withdraw.png)

### 7. Sequence Diagram — Admin Monitoring & Reset Penampung

Alur autentikasi admin, polling status perangkat, reset penampung, dan
pengaturan perangkat.

![Diagram Sekuens Admin Monitoring](docs/diagrams/sequence_admin_monitoring.png)

> **Render ulang diagram (opsional):**
>
> ```bash
> # membutuhkan Java + Graphviz (perintah `dot` pada PATH)
> java -jar plantuml.jar -tpng -charset UTF-8 docs/diagrams/*.puml
> ```
>
> Jika Graphviz tidak tersedia, tambahkan `!pragma layout smetana` di bawah
> `@startuml` pada setiap file `.puml`.

---

## Skema Database

Database default: **MySQL 8**, nama `smart_waste`. Tabel dibuat otomatis oleh
SQLAlchemy saat backend pertama kali berjalan (`Base.metadata.create_all`),
atau melalui `setup_database.py` / import `smart_waste.sql`.

| Tabel | Fungsi | Relasi utama |
|---|---|---|
| `pelanggan` | Data pribadi pelanggan (nama, NIK, HP, alamat) | Induk `user`, `usaha`, `sotran_minyak`, `tarik_dana`, `simpanana_minyak_pelanggan` |
| `user` | Akun login (username, email, password bcrypt, role) | `id_pelanggan` → `pelanggan`; memiliki banyak `qr_tokens` |
| `usaha` | Data usaha milik pelanggan | `id_pelanggan` → `pelanggan` |
| `sotran_minyak` | Transaksi setoran minyak (tanggal, jam, berat, reward) | `id_pelanggan` → `pelanggan` |
| `tarik_dana` | Transaksi penarikan saldo | `id_pelanggan` → `pelanggan` |
| `harga_minyak` | Harga acuan per kg (harga terbaru yang dipakai) | Referensi perhitungan reward |
| `simpanana_minyak_pelanggan` | Ringkasan saldo, total setoran, total penarikan | Satu-satu dengan `pelanggan` |
| `devices` | Status perangkat IoT (berat, kapasitas, status) | Berdiri sendiri (satu perangkat utama) |
| `qr_tokens` | Token QR sekali pakai (`jti`, kedaluwarsa, status pakai) | `id_user` → `user` |

> Nama tabel `simpanana_minyak_pelanggan` (dengan "simpanana") memang demikian
> di model dan database. Gunakan nama tersebut saat menulis query manual.

`smart_waste.sql` juga memuat tabel tambahan dari eksperimen analitik
(`clustering_log`, `cluster_centroid`, `cluster_result`, `region_*`,
`user_region`) yang **tidak digunakan** oleh kode backend saat ini.

### Aturan perhitungan reward

```text
reward = (qty_stor_gram / 1000) × harga_minyak_terkini
```

- `harga_minyak_terkini` = record `harga_minyak` dengan `id_harga_minyak` terbesar.
- Setoran menambah `total_stor_minyak` dan `nominal_uang_dimiliki` pelanggan.
- Penarikan mengurangi `nominal_uang_dimiliki` dan menambah
  `total_tarik_uang_dimiki`.
- Berat pada `devices` bertambah setiap setoran; jika melewati kapasitas,
  status berubah menjadi `penuh`.

---

## Referensi API

Base URL lokal: `http://localhost:8000` · Dokumentasi interaktif: `/docs`

### Autentikasi & Pengguna

| Metode | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| POST | `/auth/register` | — | Registrasi user + pelanggan + simpanan awal |
| POST | `/auth/login` | — | Login email & password, menghasilkan JWT |
| GET | `/auth/me` | JWT | Profil user + data pelanggan + saldo |
| GET | `/pelanggan/qr` | JWT | Data `id_pelanggan` untuk QR lama |
| GET | `/pelanggan/me` | JWT | Data pelanggan milik user |
| PUT | `/pelanggan/me` | JWT | Ubah data pelanggan |
| GET | `/pelanggan/` | JWT admin | Daftar semua pelanggan |
| GET | `/usaha/my` | JWT | Daftar usaha milik pelanggan |
| POST | `/usaha/` | JWT | Tambah usaha |
| PUT | `/usaha/{id_usaha}` | JWT | Ubah usaha (harus milik sendiri) |
| DELETE | `/usaha/{id_usaha}` | JWT | Hapus usaha (harus milik sendiri) |

### QR Code

| Metode | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| GET | `/qr/generate` | JWT | Membuat token QR sekali pakai (15 menit) |
| POST | `/qr/scan` | — (kiosk) | Validasi token QR dari mesin kiosk |
| GET | `/qr/status/{token_jti}` | JWT | Cek status token (dipakai/kedaluwarsa) |

### Setoran Minyak

| Metode | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| POST | `/sotran-minyak/scan` | — (kiosk) | Catat setoran dari kiosk (`id_pelanggan`, `weight`) |
| POST | `/sotran-minyak/validate-qr` | — (kiosk) | Validasi pelanggan sebelum menimbang |
| GET | `/sotran-minyak/my` | JWT | Riwayat setoran pelanggan |
| GET | `/sotran-minyak/` | JWT admin | Semua setoran (pagination) |
| GET | `/sotran-minyak/device-status` | — | Status penampung untuk perangkat |
| GET | `/sotran-minyak/live-scale/{device_id}` | — | Berat real-time dari MQTT |
| GET | `/sotran-minyak/live-scale` | — | Berat real-time semua device |

### Saldo & Penarikan

| Metode | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| GET | `/simpanan/my` | JWT | Saldo, total setoran, total penarikan |
| POST | `/tarik-dana/request` | JWT | Ajukan penarikan saldo |
| GET | `/tarik-dana/history` | JWT | Riwayat penarikan pelanggan |
| GET | `/tarik-dana/` | JWT admin | Semua penarikan (pagination) |

### Harga & Perangkat

| Metode | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| GET | `/harga-minyak/terkini` | — | Harga minyak terbaru |
| GET | `/harga-minyak/` | — | Riwayat harga |
| POST | `/harga-minyak/` | JWT admin | Set harga baru |
| PUT | `/harga-minyak/{id_harga}` | JWT admin | Ubah harga |
| GET | `/admin/device/status` | JWT admin | Status perangkat & penampung |
| POST | `/admin/device/reset-container` | JWT admin | Reset berat & status setelah ganti jeriken |
| PATCH | `/admin/device/settings` | JWT admin | Ubah nama, lokasi, kapasitas |

> **Catatan auth admin:** endpoint `/admin/device/*` memakai dependency
> `get_current_user` sehingga menerima JWT dari `/auth/login` milik user dengan
> `role = "admin"`. Lihat [Catatan Implementasi](#catatan-implementasi--batasan)
> untuk perbedaan dengan pemanggilan di web admin.

---

## Instalasi & Menjalankan

### Prasyarat

- Python 3.11+ dan pip
- Node.js 20+ dan npm
- MySQL 8 (atau MariaDB kompatibel)
- Git
- (Kiosk) Raspberry Pi, kamera, Mosquitto, ESP32-S3 + load cell
- (Build APK) JDK 17+, Android SDK, Gradle wrapper (sudah tersedia di `android/`)

### 1. Clone repositori

```bash
git clone <URL_REPOSITORI> smart-waste
cd smart-waste
```

### 2. Menyiapkan database

**Opsi A — otomatis (disarankan, akan menghapus database lama):**

```bash
cd backend
python setup_database.py
```

Script ini membuat database `smart_waste`, semua tabel, akun admin
(`admin` / `admin123`), perangkat default, dan harga minyak Rp6.000.

**Opsi B — import dump SQL:**

```bash
mysql -u root -p < smart_waste.sql
```

Backend tetap akan membuat tabel yang belum ada (misalnya `qr_tokens`)
saat pertama kali dijalankan.

**Opsi C — tanpa MySQL (SQLite, untuk uji cepat):**

Isi `.env` backend dengan:

```env
DATABASE_URL=sqlite:///./smart_waste.db
```

### 3. Menjalankan Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux / macOS
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env      # Windows: copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend aktif di `http://localhost:8000` dan dokumentasi Swagger di
`http://localhost:8000/docs`.

Membuat akun admin manual (jika belum ada):

```bash
python create_admin.py     # username: admin, password: admin123
python seed_user.py        # opsional: user@example.com / password123
```

### 4. Menjalankan Aplikasi Mobile

```bash
cd frontend/mobile-user
npm install
npm run dev -- --port 5173
```

Aplikasi berjalan di `http://localhost:5173`. Pastikan `VITE_API_URL` pada
`.env` mengarah ke backend (default `http://localhost:8000`).

### 5. Menjalankan Web Admin

```bash
cd frontend/web-admin
npm install
npm run dev -- --port 5174
```

Web admin berjalan di `http://localhost:5174`. Vite mem-proxy request
`/admin` dan `/iot` ke `http://localhost:8000`.

### 6. Menjalankan Kiosk Raspberry Pi

Ikuti panduan lengkap di [`raspberry_pi/README.md`](raspberry_pi/README.md).
Ringkasnya:

```bash
sudo apt update
sudo apt install -y python3-pip libzbar0 libgl1 libglib2.0-0
pip3 install -r requirements.txt
cp .env.example .env      # isi BACKEND_BASE_URL
python3 smart_waste_pi.py
```

Pastikan Mosquitto berjalan dan ESP32 mengirim JSON ke
`loadcell/<device>/data`, misalnya:

```json
{ "device": "esp32s3-01", "weight": 1234.5, "unit": "gram", "rssi": -55, "uptime": 120 }
```

### 7. Menghubungkan Webhook/Publikasi dengan ngrok

Xendit dan perangkat di luar jaringan lokal membutuhkan URL publik:

```bash
ngrok http 8000
```

Salin URL `Forwarding` (contoh `https://xxxx.ngrok-free.dev`) lalu:

- Perbarui `.env` Raspberry Pi (`BACKEND_BASE_URL`) dan env frontend.
- Jika integrasi payout Xendit nanti diaktifkan, daftarkan webhook ke
  `https://xxxx.ngrok-free.dev/withdrawals/webhook/xendit` (endpoint webhook
  belum tersedia di backend saat ini).

Satu perintah untuk menyinkronkan URL ke semua konfigurasi (Windows):

```powershell
powershell -ExecutionPolicy Bypass -File .\set_ngrok_url.ps1 -Url https://URL-BARU.ngrok-free.dev
```

Tambahkan `-Build` untuk sekaligus membangun ulang kedua APK.

### 8. Menjalankan Semua Service Sekaligus (bash)

```bash
bash start_all.sh
```

Script menjalankan backend (`8000`), mobile (`5173`), dan web admin (`5174`)
di background. Log tersedia di masing-masing folder.

### 9. Build APK Android

```powershell
cd frontend/mobile-user
powershell -ExecutionPolicy Bypass -File .\build_android_apk.ps1
```

Menghasilkan dua APK di folder `builds/`:

| File | Mode |
|---|---|
| `SmartWaste-Simulasi-v1.0.0-simulasi.apk` | Simulasi (tanpa alat) |
| `SmartWaste-Produksi-v1.0.0.apk` | Produksi (sensor & kiosk) |

Perbedaan perilaku kedua mode dijelaskan di [`builds/README.md`](builds/README.md).

### Akun default

| Peran | Username / Email | Password |
|---|---|---|
| Admin | `admin` / `admin@smartwaste.id` | `admin123` |
| Pelanggan (seed) | `user1` / `user@example.com` | `password123` |

> Ganti password dan `SECRET_KEY` sebelum digunakan di produksi.

---

## Konfigurasi Environment

### Backend (`backend/.env`)

| Variabel | Default | Keterangan |
|---|---|---|
| `DATABASE_URL` | `mysql+pymysql://root:@localhost:3306/smart_waste` | Koneksi database |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASS` / `DB_NAME` | `localhost` / `3306` / `root` / kosong / `smart_waste` | Dipakai `setup_database.py` |
| `SECRET_KEY` | nilai contoh | Kunci tanda tangan JWT — **wajib diganti** |
| `ALGORITHM` | `HS256` | Algoritma JWT |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Masa berlaku token login |
| `REWARD_PER_GRAM` | `10` | Konfigurasi reward (perhitungan aktual memakai harga per kg) |
| `MQTT_BROKER_HOST` | `192.168.100.148` | Alamat broker Mosquitto |
| `MQTT_BROKER_PORT` | `1883` | Port broker |
| `MQTT_TOPIC_DATA` | `loadcell/+/data` | Topic data timbangan |
| `MQTT_TOPIC_STATUS` | `loadcell/+/status` | Topic status perangkat |
| `MQTT_ENABLED` | `true` | Aktifkan koneksi MQTT saat startup |
| `XENDIT_SECRET_KEY` | contoh | Kunci API Xendit (belum dipakai endpoint) |

### Frontend Mobile (`frontend/mobile-user/.env*`)

| Variabel | Contoh | Keterangan |
|---|---|---|
| `VITE_API_URL` | `https://xxxx.ngrok-free.dev` / `http://localhost:8000` | Base URL backend |
| `VITE_APP_MODE` | `simulation` / `production` | Menentukan alur timbangan & tombol demo |
| `VITE_APP_VERSION` | `1.0.0` | Ditampilkan di aplikasi |

### Raspberry Pi (`raspberry_pi/.env`)

| Variabel | Default | Keterangan |
|---|---|---|
| `BACKEND_BASE_URL` | — | URL backend (https, tanpa `/` di akhir) |
| `DEVICE_ID` | `esp32s3-01` | ID perangkat, harus sama dengan ESP32 |
| `MQTT_BROKER_HOST` / `MQTT_BROKER_PORT` | `127.0.0.1` / `1883` | Broker lokal |
| `MQTT_TOPIC_DATA` | `loadcell/+/data` | Topic data berat |
| `CAMERA_INDEX` | `0` | Indeks kamera |
| `MIN_DEPOSIT_GRAMS` | `50` | Berat minimum dianggap setoran |
| `STABLE_SECONDS` / `STABLE_TOLERANCE_GRAMS` | `3` / `5` | Kriteria berat stabil |
| `SESSION_TIMEOUT_SECONDS` | `300` | Batas waktu satu sesi setoran |
| `QR_COOLDOWN_SECONDS` | `5` | Jeda antar-scan QR |

---

## Catatan Implementasi & Batasan

Beberapa hal berikut perlu diketahui sebelum mengembangkan lebih lanjut:

1. **Endpoint login/laporan admin belum terdaftar.**
   `frontend/web-admin/App.jsx` memanggil `/admin/auth/login`,
   `/admin/deposits/`, dan `/admin/deposits/stats`, tetapi router tersebut belum
   ada di `backend/app/main.py`. Yang tersedia adalah `/auth/login` dan
   `/admin/device/*`. Akibatnya login panel admin saat ini gagal (404).
   Solusi sementara: gunakan `/auth/login` dengan akun admin lalu sesuaikan
   pemanggilan API di `App.jsx`, atau implementasikan router admin auth dan
   deposits di backend.
2. **File duplikat/legacy di `backend/app/models/`.**
   `admin_auth.py` dan `admin_device.py` di folder tersebut sebenarnya berisi
   kode router (bukan model) dan mengimpor `app.models.admin` yang tidak ada.
   File ini tidak diimpor oleh `app/models/__init__.py`, jadi tidak berbahaya,
   tetapi sebaiknya dipindahkan atau dihapus.
3. **Integrasi Xendit belum aktif.** `app/services/xendit_service.py` sudah
   tersedia, namun `POST /tarik-dana/request` hanya mencatat transaksi internal
   dan mengurangi saldo; payout ke e-wallet belum dipanggil.
4. **`POST /sotran-minyak/scan` dan `/qr/scan` belum memakai autentikasi
   perangkat.** Untuk produksi, tambahkan API key/secret khusus kiosk.
5. **Perbedaan nomor tabel.** Model `SimpananMinyakPelanggan` memakai nama tabel
   `simpanana_minyak_pelanggan`; jangan mengubahnya tanpa migrasi data.
6. **Database SQLite.** `backend/app/core/database.py` mendukung SQLite jika
   `DATABASE_URL` diawali `sqlite`. File `backend/smart_waste.db` yang ada di
   repositori kemungkinan merupakan sisa pengujian lokal.
7. **`smart_waste.sql` memuat tabel clustering lama** yang tidak dipakai kode
   saat ini; aman diabaikan atau dihapus pada dump baru.

---

## Troubleshooting

| Gejala | Kemungkinan penyebab & solusi |
|---|---|
| `Gagal koneksi ke MySQL` | MySQL belum berjalan atau kredensial `.env` salah. Cek `DB_HOST`, `DB_USER`, `DB_PASS`. |
| Login mobile gagal / 401 | Email belum terdaftar, password salah, atau token kedaluwarsa. Coba registrasi ulang. |
| QR terus "Menunggu Scan" | Kiosk belum memanggil `/qr/scan`, token kedaluwarsa (15 menit), atau `BACKEND_BASE_URL` Pi salah. |
| Berat selalu 0 | Broker MQTT tidak aktif, topik ESP32 tidak cocok, atau `MQTT_ENABLED=false`. Cek `GET /sotran-minyak/live-scale`. |
| Status "Alat belum terhubung" | Data MQTT lebih dari 30 detik tidak diperbarui (dianggap offline). Periksa jaringan dan broker. |
| Halaman admin 404 saat login | Endpoint `/admin/auth/login` belum tersedia (lihat catatan nomor 1). |
| APK tidak bisa akses backend | `VITE_API_URL` masih `localhost` atau URL ngrok berubah. Jalankan `set_ngrok_url.ps1` lalu build ulang. |
| Setoran tercatat ganda | Token QR hanya sekali pakai; pastikan aplikasi tidak mengirim berat dari HP pada mode produksi (kiosk yang mencatat). |
| Notifikasi penampung penuh tidak muncul | Izin notifikasi browser belum diberikan atau status sudah normal. |

---

## Roadmap Pengembangan

- [ ] Router admin auth (`/admin/auth/login`, `/admin/auth/me`) dan laporan
      deposit (`/admin/deposits`, `/admin/deposits/stats`).
- [ ] Integrasi payout Xendit pada endpoint penarikan + webhook status.
- [ ] Autentikasi perangkat kiosk (API key/secret) untuk endpoint scan.
- [ ] Dashboard analitik lanjutan (clustering pelanggan, tren volume).
- [ ] Notifikasi push (FCM) untuk penampung penuh dan setoran berhasil.
- [ ] Migrasi database dengan Alembic.
- [ ] Unit/integration test otomatis untuk alur setoran dan penarikan.

---

## Lisensi

Proyek ini dikembangkan untuk kebutuhan tugas/implementasi sistem Smart Waste.
Silakan sesuaikan lisensi dengan kebijakan pemilik repositori.
