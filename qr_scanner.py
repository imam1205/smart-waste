import cv2
from pyzbar.pyzbar import decode
import numpy as np
import time
import requests

def main():
    # Inisialisasi kamera (0 adalah ID default untuk kamera USB/Pi Camera)
    cap = cv2.VideoCapture(0)

    # Atur resolusi kamera (Opsional, untuk performa lebih baik di Raspberry Pi)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    print("Mulai membaca kamera... Tekan 'q' pada keyboard untuk keluar.")
    
    # Tunggu sebentar agar kamera siap
    time.sleep(2.0)

    while True:
        # Baca frame dari kamera
        success, frame = cap.read()
        
        if not success:
            print("Gagal membaca dari kamera. Pastikan kamera terpasang dengan benar dan tidak sedang digunakan oleh program lain.")
            break

        # Mengubah frame menjadi hitam putih (grayscale) 
        # untuk meningkatkan kontras sehingga QR Code lebih mudah/cepat dibaca oleh pyzbar
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Dekode QR code di dalam frame yang sudah grayscale
        for barcode in decode(gray):
            # Ekstrak data teks dari QR Code
            data = barcode.data.decode('utf-8')
            
            # Gambar polygon (kotak) di sekitar QR Code
            pts = barcode.polygon
            if len(pts) == 4:
                pts = np.array([(pt.x, pt.y) for pt in pts], np.int32)
                pts = pts.reshape((-1, 1, 2))
                cv2.polylines(frame, [pts], True, (0, 255, 0), 3)
            
            # Tampilkan teks data QR Code di layar kamera
            rect = barcode.rect
            cv2.putText(frame, data, (rect.left, rect.top - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
            
            print(f"QR Code Terdeteksi: {data}")
            
            # Mengirim data ke backend lokal via API (requests.post)
            # URL Ngrok yang sedang aktif
            BACKEND_URL = "https://sadness-tank-automated.ngrok-free.dev/qr/scan"
            
            try:
                response = requests.post(BACKEND_URL, json={"token": data}, timeout=3)
                if response.status_code == 200:
                    resp_data = response.json()
                    print(f"Berhasil! Backend berkata: {resp_data.get('message')}")
                    
                    # --- TAMPILAN SEMENTARA (BERHASIL) ---
                    # Menambahkan kotak hijau dan teks tebal di layar kamera
                    cv2.rectangle(frame, (30, 150), (610, 330), (0, 200, 0), cv2.FILLED)
                    cv2.putText(frame, "AKSES DITERIMA", (120, 230), cv2.FONT_HERSHEY_DUPLEX, 1.4, (255, 255, 255), 3)
                    cv2.putText(frame, "Pintu Tempat Sampah Terbuka", (140, 290), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                    cv2.imshow('Deteksi QR Code', frame)
                    cv2.waitKey(3000) # Tahan tampilan sukses (dan freeze kamera) selama 3 detik
                    # -------------------------------------
                    
                    # TODO: Tambahkan kode untuk menggerakkan motor servo di sini
                     
                else:
                    print(f"Gagal verifikasi. Status Code: {response.status_code}")
                    print(f"Error: {response.text}")
                    
                    # --- TAMPILAN SEMENTARA (GAGAL/TOKEN EXPIRED) ---
                    cv2.rectangle(frame, (50, 150), (590, 270), (0, 0, 200), cv2.FILLED)
                    cv2.putText(frame, "AKSES DITOLAK", (140, 230), cv2.FONT_HERSHEY_DUPLEX, 1.4, (255, 255, 255), 3)
                    cv2.imshow('Deteksi QR Code', frame)
                    cv2.waitKey(2000) # Tahan tampilan gagal selama 2 detik
                    # ------------------------------------------------
                    
            except requests.exceptions.RequestException as e:
                print(f"Gagal terhubung ke backend: {e}")
                
                # --- TAMPILAN SEMENTARA (ERROR KONEKSI) ---
                cv2.rectangle(frame, (50, 150), (590, 270), (0, 165, 255), cv2.FILLED) # Warna Orange
                cv2.putText(frame, "ERROR KONEKSI", (140, 230), cv2.FONT_HERSHEY_DUPLEX, 1.4, (255, 255, 255), 3)
                cv2.imshow('Deteksi QR Code', frame)
                cv2.waitKey(2000)
                # ------------------------------------------

        # Tampilkan hasil kamera di jendela (opsional, bisa dinonaktifkan jika Raspberry Pi berjalan headless/tanpa layar)
        cv2.imshow('Deteksi QR Code', frame)

        # Keluar dari loop jika tombol 'q' ditekan (delay 1 ms)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    # Bersihkan resources setelah selesai
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
