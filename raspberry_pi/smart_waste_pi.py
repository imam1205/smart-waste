"""
Smart Waste - Program Raspberry Pi (kiosk QR + timbangan + setoran).

Alur yang benar sesuai kontrak backend:
1. Pi memindai QR pelanggan.
2. Pi memanggil POST /qr/scan untuk validasi token sekali pakai.
3. Backend mengembalikan id_pelanggan.
4. Berat minyak dibaca dari data MQTT ESP32/load cell.
5. Setelah berat stabil dan cukup, Pi memanggil POST /sotran-minyak/scan.
6. Backend mencatat setoran, mengubah saldo, dan aplikasi mobile mendeteksi
   setoran baru lewat polling.

Konfigurasi:
    Salin raspberry_pi/.env.example menjadi raspberry_pi/.env, lalu isi
    BACKEND_BASE_URL dengan URL ngrok, misalnya:
        BACKEND_BASE_URL=https://xxxx.ngrok-free.dev

    Variabel environment OS (export ...) tetap diutamakan di atas isi .env.

Jalankan:
    python smart_waste_pi.py

Tekan 'q' pada jendela kamera untuk keluar.
"""

from __future__ import annotations

import json
import logging
import os
import time
from dataclasses import dataclass, field
from typing import Any, Optional

import cv2
import numpy as np
import paho.mqtt.client as mqtt
import requests
from pyzbar.pyzbar import decode

# ---------------------------------------------------------------------------
# Konfigurasi
# ---------------------------------------------------------------------------

def _load_env_file(path: str) -> None:
    """Memuat file .env sederhana tanpa dependensi tambahan.

    Variabel yang sudah di-set di environment OS tidak ditimpa, sehingga
    operator tetap bisa override lewat `export`.
    """
    if not os.path.isfile(path):
        return

    with open(path, "r", encoding="utf-8") as env_file:
        for raw_line in env_file:
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("export "):
                line = line[len("export "):].strip()
            if "=" not in line:
                continue

            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


_ENV_FILE = os.getenv(
    "SMART_WASTE_ENV",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"),
)
_load_env_file(_ENV_FILE)

BACKEND_BASE_URL = os.getenv("BACKEND_BASE_URL", "http://127.0.0.1:8000").rstrip("/")
DEVICE_ID = os.getenv("DEVICE_ID", "esp32s3-01")

MQTT_BROKER_HOST = os.getenv("MQTT_BROKER_HOST", "127.0.0.1")
MQTT_BROKER_PORT = int(os.getenv("MQTT_BROKER_PORT", "1883"))
MQTT_TOPIC_DATA = os.getenv("MQTT_TOPIC_DATA", "loadcell/+/data")

CAMERA_INDEX = int(os.getenv("CAMERA_INDEX", "0"))
HTTP_TIMEOUT = float(os.getenv("HTTP_TIMEOUT", "8"))
MIN_DEPOSIT_GRAMS = float(os.getenv("MIN_DEPOSIT_GRAMS", "50"))
STABLE_SECONDS = float(os.getenv("STABLE_SECONDS", "3"))
STABLE_TOLERANCE_GRAMS = float(os.getenv("STABLE_TOLERANCE_GRAMS", "5"))
SESSION_TIMEOUT_SECONDS = float(os.getenv("SESSION_TIMEOUT_SECONDS", "300"))
QR_COOLDOWN_SECONDS = float(os.getenv("QR_COOLDOWN_SECONDS", "5"))

HEADERS = {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "1",
}

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("smart_waste_pi")


def check_backend() -> bool:
    """Cek cepat apakah URL backend (termasuk ngrok) bisa diakses dari Pi."""
    url = f"{BACKEND_BASE_URL}/"
    try:
        response = requests.get(
            url,
            headers={"ngrok-skip-browser-warning": "1"},
            timeout=HTTP_TIMEOUT,
        )
    except requests.RequestException as exc:
        log.error("Backend TIDAK terjangkau (%s): %s", url, exc)
        log.error("Periksa koneksi internet Pi, URL ngrok, dan pastikan backend + ngrok berjalan.")
        return False

    if response.status_code >= 400:
        log.error("Backend merespons HTTP %s dari %s", response.status_code, url)
        return False

    log.info("Backend OK: %s (HTTP %s)", url, response.status_code)
    return True


# ---------------------------------------------------------------------------
# State timbangan dari MQTT
# ---------------------------------------------------------------------------

@dataclass
class ScaleState:
    weight: float = 0.0
    last_update: float = 0.0
    last_change: float = 0.0
    stable_since: Optional[float] = None
    online: bool = False


scale_state = ScaleState()


def _on_mqtt_connect(client, userdata, flags, reason_code, properties=None):
    if getattr(reason_code, "is_failure", False):
        log.error("Gagal terhubung ke MQTT broker: %s", reason_code)
        return
    log.info("Terhubung ke MQTT broker %s:%s", MQTT_BROKER_HOST, MQTT_BROKER_PORT)
    client.subscribe(MQTT_TOPIC_DATA, qos=0)
    log.info("Subscribe topik timbangan: %s", MQTT_TOPIC_DATA)


def _on_mqtt_message(client, userdata, msg):
    try:
        payload = json.loads(msg.payload.decode("utf-8"))
        device = str(payload.get("device", "")).strip()
        if device and device != DEVICE_ID:
            return

        weight = float(payload.get("weight", 0.0))
    except (ValueError, TypeError, json.JSONDecodeError) as exc:
        log.warning("Payload MQTT tidak valid dari %s: %s", msg.topic, exc)
        return

    now = time.time()
    old_weight = scale_state.weight

    scale_state.weight = weight
    scale_state.last_update = now
    scale_state.online = True

    if abs(weight - old_weight) > STABLE_TOLERANCE_GRAMS:
        scale_state.last_change = now
        scale_state.stable_since = None
    elif scale_state.stable_since is None:
        scale_state.stable_since = now


def _on_mqtt_disconnect(client, userdata, disconnect_flags, reason_code=None, properties=None):
    scale_state.online = False
    log.warning("Terputus dari MQTT broker, mencoba reconnect otomatis...")


def start_mqtt() -> mqtt.Client:
    try:
        client = mqtt.Client(
            callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
            client_id=f"raspberry_pi_{DEVICE_ID}",
        )
    except AttributeError:
        client = mqtt.Client(client_id=f"raspberry_pi_{DEVICE_ID}")

    client.on_connect = _on_mqtt_connect
    client.on_message = _on_mqtt_message
    client.on_disconnect = _on_mqtt_disconnect
    client.reconnect_delay_set(min_delay=1, max_delay=30)
    client.connect_async(MQTT_BROKER_HOST, MQTT_BROKER_PORT, keepalive=60)
    client.loop_start()
    return client


def stable_duration(now: Optional[float] = None) -> float:
    now = now or time.time()
    if scale_state.stable_since is None:
        return 0.0
    return now - scale_state.stable_since


def scale_is_online(now: Optional[float] = None, timeout: float = 10.0) -> bool:
    now = now or time.time()
    return scale_state.online and (now - scale_state.last_update) <= timeout


# ---------------------------------------------------------------------------
# HTTP ke backend
# ---------------------------------------------------------------------------

def _post(path: str, payload: dict[str, Any]) -> tuple[bool, dict[str, Any]]:
    url = f"{BACKEND_BASE_URL}{path}"
    try:
        response = requests.post(url, json=payload, headers=HEADERS, timeout=HTTP_TIMEOUT)
    except requests.RequestException as exc:
        log.error("Gagal menghubungi backend %s: %s", url, exc)
        return False, {"detail": str(exc)}

    try:
        data = response.json()
    except ValueError:
        data = {"detail": response.text}

    if response.status_code >= 400:
        log.error("Backend menolak %s (HTTP %s): %s", path, response.status_code, data)
        return False, data

    return True, data


def validate_qr(token: str) -> tuple[bool, dict[str, Any]]:
    return _post("/qr/scan", {"token": token})


def submit_deposit(id_pelanggan: int, weight_grams: float) -> tuple[bool, dict[str, Any]]:
    return _post(
        "/sotran-minyak/scan",
        {
            "id_pelanggan": int(id_pelanggan),
            "weight": float(weight_grams),
        },
    )


# ---------------------------------------------------------------------------
# Sesi penyetoran
# ---------------------------------------------------------------------------

@dataclass
class DepositSession:
    id_pelanggan: int
    nm_pelanggan: str
    started_at: float = field(default_factory=time.time)
    baseline_weight: float = 0.0
    last_submit_attempt: float = 0.0
    submitted: bool = False


def main() -> None:
    log.info("Backend target: %s", BACKEND_BASE_URL)
    check_backend()

    mqtt_client = start_mqtt()

    cap = cv2.VideoCapture(CAMERA_INDEX)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    if not cap.isOpened():
        raise RuntimeError(
            "Kamera tidak bisa dibuka. Cek CAMERA_INDEX dan izin kamera Raspberry Pi."
        )

    log.info("QR scanner siap. Backend: %s", BACKEND_BASE_URL)

    session: Optional[DepositSession] = None
    last_scanned_token: Optional[str] = None
    last_scan_time = 0.0
    last_qr_result: Optional[tuple[bool, str]] = None
    last_qr_result_until = 0.0

    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                log.error("Gagal membaca frame kamera.")
                break

            now = time.time()
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            barcodes = decode(gray)

            # Batalkan sesi yang terlalu lama.
            if session and (now - session.started_at) > SESSION_TIMEOUT_SECONDS:
                log.warning("Sesi QR %s timeout, dibatalkan.", session.nm_pelanggan)
                session = None
                last_qr_result = (False, "SESI TIMEOUT")
                last_qr_result_until = now + 2.5

            # Proses QR hanya jika tidak ada sesi aktif.
            for barcode in barcodes:
                raw_token = barcode.data.decode("utf-8", errors="ignore").strip()
                if not raw_token:
                    continue

                polygon = barcode.polygon
                if len(polygon) == 4:
                    pts = np.array([(p.x, p.y) for p in polygon], np.int32).reshape((-1, 1, 2))
                    cv2.polylines(frame, [pts], True, (0, 255, 0), 3)

                if session:
                    continue
                if raw_token == last_scanned_token and (now - last_scan_time) < QR_COOLDOWN_SECONDS:
                    continue

                last_scanned_token = raw_token
                last_scan_time = now
                log.info("QR terdeteksi, memvalidasi ke backend...")

                ok_scan, scan_data = validate_qr(raw_token)
                if ok_scan:
                    id_pelanggan = scan_data.get("id_pelanggan")
                    nm_pelanggan = scan_data.get("user_email") or f"Pelanggan #{id_pelanggan}"

                    if id_pelanggan is None:
                        log.error("Backend tidak mengembalikan id_pelanggan: %s", scan_data)
                        last_qr_result = (False, "ID PELANGGAN TIDAK ADA")
                        last_qr_result_until = now + 2.5
                    else:
                        session = DepositSession(
                            id_pelanggan=int(id_pelanggan),
                            nm_pelanggan=str(nm_pelanggan),
                            baseline_weight=scale_state.weight,
                        )
                        log.info("QR VALID: %s (id_pelanggan=%s). Silakan tuangkan minyak.", nm_pelanggan, id_pelanggan)
                        last_qr_result = (True, f"{nm_pelanggan} - SILAKAN TUANGKAN")
                        last_qr_result_until = now + 3.0
                else:
                    detail = str(scan_data.get("detail", "QR TIDAK VALID")).upper()
                    last_qr_result = (False, detail[:38])
                    last_qr_result_until = now + 2.5

                # Cukup satu QR per frame.
                break

            # Evaluasi setoran jika ada sesi aktif.
            if session and not session.submitted:
                current = scale_state.weight
                # Hitung selisih terhadap berat saat QR dipindai supaya sisa
                # minyak/berat wadah yang sudah ada tidak ikut tercatat.
                delta = max(0.0, current - session.baseline_weight)
                stable_for = stable_duration(now)
                enough_weight = delta >= MIN_DEPOSIT_GRAMS
                can_retry = (now - session.last_submit_attempt) >= 3.0

                if enough_weight and stable_for >= STABLE_SECONDS and can_retry:
                    session.last_submit_attempt = now
                    log.info(
                        "Berat stabil %.1f g selama %.1f s. Mengirim setoran untuk %s...",
                        delta,
                        stable_for,
                        session.nm_pelanggan,
                    )
                    ok_deposit, deposit_data = submit_deposit(session.id_pelanggan, delta)

                    if ok_deposit:
                        session.submitted = True
                        setoran = deposit_data.get("setoran", {})
                        log.info(
                            "SETORAN BERHASIL: %.1f g, reward Rp%.0f, saldo baru Rp%.0f",
                            float(setoran.get("qty_stor", delta)),
                            float(setoran.get("harga_storan_minyak", 0)),
                            float(deposit_data.get("saldo_baru", 0)),
                        )
                        last_qr_result = (True, f"BERHASIL +Rp{float(deposit_data.get('saldo_baru', 0)):,.0f}")
                        last_qr_result_until = now + 4.0

            # Jika setoran selesai, tunggu sebentar lalu bersihkan sesi.
            if session and session.submitted and (now - session.last_submit_attempt) > 3.0:
                session = None
                last_scanned_token = None

            # Overlay status
            status_online = scale_is_online(now)
            cv2.rectangle(frame, (0, 0), (frame.shape[1], 64), (20, 40, 30), cv2.FILLED)
            cv2.putText(
                frame,
                f"Berat: {scale_state.weight:,.1f} g | Sensor: {'ONLINE' if status_online else 'OFFLINE'}",
                (12, 24),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.62,
                (255, 255, 255),
                2,
            )

            if session and not session.submitted:
                label = f"Sesi: {session.nm_pelanggan} | stabil {stable_duration(now):.1f}/{STABLE_SECONDS:.0f} s"
            elif session and session.submitted:
                label = "Setoran selesai. Terima kasih!"
            else:
                label = "Tunjukkan QR Code ke kamera"

            cv2.putText(
                frame,
                label[:70],
                (12, 52),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.52,
                (180, 255, 180),
                2,
            )

            # Hasil QR / setoran
            if last_qr_result and now < last_qr_result_until:
                success, message = last_qr_result
                color = (0, 160, 0) if success else (0, 0, 200)
                cv2.rectangle(frame, (30, 150), (610, 330), color, cv2.FILLED)
                cv2.putText(
                    frame,
                    "BERHASIL" if success else "DITOLAK",
                    (70, 220),
                    cv2.FONT_HERSHEY_DUPLEX,
                    1.2,
                    (255, 255, 255),
                    3,
                )
                cv2.putText(
                    frame,
                    message[:45],
                    (55, 280),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.65,
                    (255, 255, 255),
                    2,
                )

            cv2.imshow("Smart Waste - Raspberry Pi", frame)
            if cv2.waitKey(1) & 0xFF == ord("q"):
                break

    finally:
        cap.release()
        cv2.destroyAllWindows()
        mqtt_client.loop_stop()
        mqtt_client.disconnect()
        log.info("Program Raspberry Pi dihentikan.")


if __name__ == "__main__":
    main()
