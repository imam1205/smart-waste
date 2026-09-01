import cv2
from pyzbar.pyzbar import decode
import numpy as np
import time
import requests
import os

# ==============================================================================
# KONFIGURASI BACKEND URL
# ==============================================================================
# Gunakan http://127.0.0.1:8000/qr/scan jika menjalankan scanner di komputer yang sama dengan backend.
# Gunakan URL Ngrok jika scanner dijalankan di perangkat berbeda (misal Raspberry Pi).
BACKEND_URL = os.getenv(
    "BACKEND_URL",
    "http://127.0.0.1:8000/qr/scan"
)

# Durasi jeda (cooldown) dalam detik agar QR yang sama tidak ter-scan berulang-ulang dalam 1 kali tayang
COOLDOWN_SECONDS = 5.0


def main():
    print("=" * 60)
    print("  Smart Waste - IoT QR Scanner")
    print(f"  Target Backend: {BACKEND_URL}")
    print("=" * 60)

    # Inisialisasi kamera (0 adalah ID default untuk kamera USB/Pi Camera)
    cap = cv2.VideoCapture(0)

    # Atur resolusi kamera
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    print("Mulai membaca kamera... Tekan 'q' pada keyboard untuk keluar.\n")
    time.sleep(1.5)

    last_scanned_token = None
    last_scanned_time = 0.0

    while True:
        success, frame = cap.read()
        if not success:
            print("Gagal membaca dari kamera. Pastikan kamera terpasang dengan benar.")
            break

        # Grayscale untuk deteksi lebih cepat dan kontras tinggi
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Dekode QR code di dalam frame
        barcodes = decode(gray)

        for barcode in barcodes:
            raw_data = barcode.data.decode('utf-8').strip()
            if not raw_data:
                continue

            current_time = time.time()

            # Gambar polygon (kotak hijau) di sekitar QR Code
            pts = barcode.polygon
            if len(pts) == 4:
                pts = np.array([(pt.x, pt.y) for pt in pts], np.int32)
                pts = pts.reshape((-1, 1, 2))
                cv2.polylines(frame, [pts], True, (0, 255, 0), 3)

            # Cek jika token yang sama baru saja dipindai dalam rentang cooldown
            if raw_data == last_scanned_token and (current_time - last_scanned_time) < COOLDOWN_SECONDS:
                # Lewati agar tidak mengirim request duplikat ke backend
                continue

            # Update cache scan terakhir
            last_scanned_token = raw_data
            last_scanned_time = current_time

            print(f"[{time.strftime('%H:%M:%S')}] QR Code Terdeteksi ({len(raw_data)} karakter)")
            print(f"Mengirim verifikasi ke {BACKEND_URL}...")

            try:
                response = requests.post(BACKEND_URL, json={"token": raw_data}, timeout=4)
                
                if response.status_code == 200:
                    resp_data = response.json()
                    user_email = resp_data.get("user_email", "User")
                    print(f"✅ AKSES DITERIMA! User: {user_email} | Pesan: {resp_data.get('message')}\n")

                    # Tampilan Sukses (Kotak Hijau)
                    cv2.rectangle(frame, (30, 140), (610, 340), (0, 180, 0), cv2.FILLED)
                    cv2.putText(frame, "AKSES DITERIMA", (120, 210), cv2.FONT_HERSHEY_DUPLEX, 1.3, (255, 255, 255), 3)
                    cv2.putText(frame, f"User: {user_email}", (80, 260), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                    cv2.putText(frame, "Pintu Terbuka, Silakan Masuk", (110, 310), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                    cv2.imshow('Deteksi QR Code', frame)
                    cv2.waitKey(3000)

                else:
                    err_detail = "Akses ditolak"
                    try:
                        err_json = response.json()
                        err_detail = err_json.get("detail", response.text)
                    except Exception:
                        err_detail = response.text

                    print(f"❌ GAGAL (HTTP {response.status_code}): {err_detail}\n")

                    error_header = "AKSES DITOLAK"
                    if "pernah digunakan" in err_detail.lower():
                        error_header = "QR SUDAH TERPAKAI"
                    elif "kedaluwarsa" in err_detail.lower():
                        error_header = "QR KEDALUWARSA"

                    # Tampilan Gagal (Kotak Merah)
                    cv2.rectangle(frame, (30, 140), (610, 320), (0, 0, 200), cv2.FILLED)
                    cv2.putText(frame, error_header, (70, 210), cv2.FONT_HERSHEY_DUPLEX, 1.2, (255, 255, 255), 3)
                    
                    # Potong pesan error jika terlalu panjang untuk layar
                    display_msg = err_detail if len(err_detail) < 38 else err_detail[:35] + "..."
                    cv2.putText(frame, display_msg, (50, 270), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
                    cv2.imshow('Deteksi QR Code', frame)
                    cv2.waitKey(2500)

            except requests.exceptions.RequestException as e:
                print(f"⚠️ Gagal terhubung ke backend: {e}\n")

                # Tampilan Koneksi Error (Kotak Oranye)
                cv2.rectangle(frame, (40, 150), (600, 290), (0, 140, 255), cv2.FILLED)
                cv2.putText(frame, "ERROR KONEKSI", (130, 220), cv2.FONT_HERSHEY_DUPLEX, 1.3, (255, 255, 255), 3)
                cv2.putText(frame, "Cek Server / URL Backend", (140, 265), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                cv2.imshow('Deteksi QR Code', frame)
                cv2.waitKey(2000)

            # Flush buffer kamera agar frame lama tidak di-scan ulang
            for _ in range(5):
                cap.grab()

            # Break agar tidak memproses barcode ganda dalam satu frame
            break

        # Tampilkan frame kamera
        cv2.imshow('Deteksi QR Code', frame)

        # Keluar jika tekan 'q'
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
