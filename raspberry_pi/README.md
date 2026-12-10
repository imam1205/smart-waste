# Raspberry Pi - Smart Waste Kiosk

Program ini adalah versi lengkap alur kiosk:

1. Kamera Raspberry Pi memindai QR pelanggan.
2. Pi memanggil `POST /qr/scan` untuk validasi token sekali pakai.
3. Pi menerima `id_pelanggan` dari backend.
4. Berat minyak dibaca dari MQTT (`loadcell/<device>/data`).
5. Setelah berat stabil, Pi memanggil `POST /sotran-minyak/scan`.
6. Backend menyimpan setoran dan mengubah saldo pelanggan.

## Perbedaan dengan `qr_scanner.py` lama

File `qr_scanner.py` di root proyek **hanya** memvalidasi QR dan menampilkan
tulisan "AKSES DITERIMA". File itu belum:

- menyimpan `id_pelanggan`,
- membaca berat timbangan,
- memanggil endpoint pencatatan setoran,
- menangani MQTT.

Karena itu, `qr_scanner.py` lama belum cukup untuk implementasi penyetoran.
Gunakan `smart_waste_pi.py` di folder ini.

## Instalasi

```bash
sudo apt update
sudo apt install -y python3-pip libzbar0 libgl1 libglib2.0-0
pip3 install -r requirements.txt
```

## Konfigurasi

Program membaca file `raspberry_pi/.env`. Salin dari contoh lalu isi URL ngrok:

```bash
cp .env.example .env
nano .env
```

Isi penting:

```env
BACKEND_BASE_URL=https://sadness-tank-automated.ngrok-free.dev
DEVICE_ID=esp32s3-01
MQTT_BROKER_HOST=127.0.0.1
MQTT_BROKER_PORT=1883
CAMERA_INDEX=0
```

`BACKEND_BASE_URL` harus **URL publik ngrok** (https, tanpa `/` di akhir),
karena Pi dan HP tidak berada di jaringan lokal yang sama dengan backend.

Jika ingin menimpa tanpa mengedit file, environment variable tetap diutamakan:

```bash
export BACKEND_BASE_URL="https://xxxx.ngrok-free.dev"
python3 smart_waste_pi.py
```

Saat mulai, program mencetak hasil cek koneksi ke backend. Jika muncul
`Backend TIDAK terjangkau`, periksa internet Pi, URL ngrok, dan pastikan
backend + ngrok di komputer server masih berjalan.

### Kalau URL ngrok berubah

URL ngrok gratis berubah setiap ngrok dijalankan ulang. Di komputer server,
satu perintah ini memperbarui konfigurasi frontend dan Raspberry Pi sekaligus:

```powershell
powershell -ExecutionPolicy Bypass -File .\set_ngrok_url.ps1 -Url https://URL-BARU.ngrok-free.dev -Build
```

Tanpa `-Build` hanya file konfigurasi yang diperbarui. Dengan `-Build`, kedua
APK juga dibangun ulang memakai URL baru.

Alternatif agar URL tidak berubah: gunakan **static domain** gratis di dashboard
ngrok, misalnya `https://smartwaste-kiosk.ngrok-free.dev`, lalu pakai domain itu
terus-menerus.

### Catatan ngrok

- Gunakan skema `https://`, bukan `http://`.
- Request dari Pi dan APK sudah mengirim header `ngrok-skip-browser-warning`,
  jadi tidak terkena halaman peringatan browser ngrok.
- Backend harus berjalan sebelum ngrok diarahkan ke port 8000, misalnya:
  `ngrok http 8000`.
- Koneksi gratis ngrok ada batasnya; untuk demo kiosk jangka panjang sebaiknya
  gunakan domain statis atau tunnel lain yang lebih stabil.

Untuk pengujian lokal di jaringan yang sama (tanpa ngrok):

```env
BACKEND_BASE_URL=http://192.168.18.11:8000
```

### Penting: ngrok hanya untuk HTTP API, bukan MQTT

ngrok yang mengarah ke `ngrok http 8000` hanya meneruskan trafik HTTP backend.
Data timbangan ESP32 tetap lewat **MQTT broker** pada port 1883 dan **tidak**
ikut terowongan ngrok. Karena itu backend harus bisa menjangkau broker:

- **Opsi paling mudah (disarankan):** jalankan backend, mosquitto, dan program
  Pi di Raspberry Pi yang sama, lalu jalankan ngrok di Pi:
  `ngrok http 8000`. Backend memakai `MQTT_BROKER_HOST=127.0.0.1`.
- **Backend di komputer lain:** backend dan Pi harus berada di jaringan lokal
  yang sama, dan `backend/.env` diisi `MQTT_BROKER_HOST=<IP-LAN-PI>`.
  Ngrok tidak akan membantu koneksi MQTT ini.


## Menjalankan

```bash
python3 smart_waste_pi.py
```

Tekan `q` pada jendela kamera untuk keluar.

## Prasyarat di backend

1. Backend berjalan dan bisa diakses dari Pi.
2. MQTT aktif di `backend/.env`:

   ```env
   MQTT_ENABLED=true
   MQTT_BROKER_HOST=IP_RASPBERRY_PI
   MQTT_BROKER_PORT=1883
   MQTT_TOPIC_DATA=loadcell/+/data
   ```

3. Mosquitto broker berjalan di Pi dan ESP32/load cell mengirim JSON:

   ```json
   {
     "device": "esp32s3-01",
     "weight": 1234.5,
     "unit": "gram",
     "rssi": -55,
     "uptime": 120
   }
   ```

## Alur data

```text
QR HP ──> kamera Pi ──> POST /qr/scan ──> backend
                                      └─> id_pelanggan

ESP32 load cell ──> MQTT broker (Pi) ──> backend (live scale)
                              └──────> smart_waste_pi.py (berat stabil)

smart_waste_pi.py ──> POST /sotran-minyak/scan ──> database + saldo
                                              └─> APK produksi polling /sotran-minyak/my
```

## Catatan keamanan

`POST /sotran-minyak/scan` saat ini belum memakai autentikasi perangkat.
Untuk produksi, sebaiknya tambahkan API key/secret khusus kiosk dan batasi
akses jaringan ke backend.
