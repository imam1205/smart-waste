# Smart Waste System

Sistem terpadu untuk manajemen limbah minyak jelantah berbasis IoT.
Proyek ini terdiri dari 3 komponen utama:
1. **Backend** (FastAPI, Python)
2. **Mobile Frontend** (Vite + React, Node.js) - Untuk Pengguna Biasa
3. **Web Admin Frontend** (Vite + React, Node.js) - Untuk Administrator

## Step-by-Step Cara Menjalankan Program

Terdapat dua cara untuk menjalankan program: **Cara Otomatis** (Sangat Disarankan) dan **Cara Manual**.

---

### Cara 1: Menjalankan Secara Otomatis (Menggunakan Script)

Anda dapat menjalankan seluruh sistem (Backend, Mobile, dan Admin) hanya dengan satu perintah:

1. Buka terminal di folder utama (`smart waste/`).
2. Jalankan perintah berikut:
   ```bash
   bash start_all.sh
   ```
3. Tunggu beberapa detik, sistem akan berjalan di background:
   - Backend berjalan di `http://localhost:8000`
   - Mobile Frontend berjalan di `http://localhost:5173`
   - Web Admin berjalan di `http://localhost:5174`

---

### Cara 2: Menjalankan Secara Manual (Satu per Satu)

Jika Anda ingin melihat log/output secara langsung di terminal, jalankan masing-masing komponen di terminal yang berbeda.

#### 1. Menjalankan Backend (FastAPI)
1. Buka terminal baru dan masuk ke folder `backend`:
   ```bash
   cd backend
   ```
2. Aktifkan virtual environment dan jalankan server:
   ```bash
   source venv/bin/activate
   uvicorn app.main:app --reload --port 8000
   ```
*(Backend akan aktif di `http://localhost:8000`)*

#### 2. Menjalankan Mobile Frontend (Pengguna)
1. Buka terminal baru dan pastikan NVM (Node Version Manager) sudah dimuat:
   ```bash
   source ~/.nvm/nvm.sh
   ```
2. Masuk ke folder aplikasi mobile:
   ```bash
   cd frontend/mobile-user
   ```
3. Jalankan server lokal:
   ```bash
   npm run dev -- --port 5173
   ```
*(Aplikasi Mobile akan aktif di `http://localhost:5173`)*

#### 3. Menjalankan Web Admin Frontend
1. Buka terminal baru dan muat NVM:
   ```bash
   source ~/.nvm/nvm.sh
   ```
2. Masuk ke folder admin:
   ```bash
   cd frontend/web-admin
   ```
3. Jalankan server lokal:
   ```bash
   npm run dev -- --port 5174
   ```
*(Aplikasi Admin akan aktif di `http://localhost:5174`)*

---

### Cara Menghubungkan Webhook Xendit (Ngrok)

Karena Xendit membutuhkan URL Publik agar bisa berkomunikasi dengan Backend lokal Anda, kita perlu menjalankan `ngrok`.

1. Buka terminal baru.
2. Jalankan perintah ngrok untuk mengekspos port 8000 (Backend):
   ```bash
   ngrok http 8000
   ```
3. Salin tautan publik bertuliskan `Forwarding` (contoh: `https://xxxx-xxxx.ngrok-free.dev`).
4. Tempelkan tautan tersebut ke dasbor Xendit pada bagian **Payouts v2** (atau **Disbursement terkirim**) ditambah dengan rute webhook:
   ```
   https://xxxx-xxxx.ngrok-free.dev/withdrawals/webhook/xendit
   ```
