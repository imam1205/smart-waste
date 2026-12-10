"""
app/services/mqtt_service.py
Service untuk menghubungkan Backend FastAPI ke MQTT Broker (Mosquitto Raspberry Pi).
Mendengarkan data sensor load cell ESP32-S3 dan menyediakannya secara realtime ke REST API & WebSocket.
"""
import json
import logging
from datetime import datetime
from typing import Dict, Any, Optional, Set
import paho.mqtt.client as mqtt
from app.core.config import settings

logger = logging.getLogger("mqtt_service")
logging.basicConfig(level=logging.INFO)

# In-memory storage untuk data timbangan realtime per device
latest_scales: Dict[str, Dict[str, Any]] = {
    # Default initial fallback
    "esp32s3-01": {
        "device": "esp32s3-01",
        "weight": 0.0,
        "unit": "gram",
        "rssi": 0,
        "uptime": 0,
        "last_updated": datetime.now().isoformat(),
        "is_online": False,
    }
}

# Sesi aktif penyetoran: device_id -> session_info
active_sessions: Dict[str, Dict[str, Any]] = {}

# Set of active WebSocket connections for live scale streaming
active_ws_connections: Set[Any] = set()

mqtt_client: Optional[mqtt.Client] = None

# Data dianggap offline jika tidak ada update berat/status selama N detik.
# Ini mencegah UI menampilkan berat lama seolah-olah sensor masih hidup.
SCALE_STALE_SECONDS = 30


def _mark_stale_scales() -> None:
    """Tandai device sebagai offline jika data terakhirnya sudah terlalu lama."""
    now = datetime.now()
    for scale in latest_scales.values():
        if not scale.get("is_online"):
            continue
        try:
            last_updated = datetime.fromisoformat(scale.get("last_updated", ""))
        except (TypeError, ValueError):
            scale["is_online"] = False
            continue
        if (now - last_updated).total_seconds() > SCALE_STALE_SECONDS:
            scale["is_online"] = False


def on_connect(client, userdata, flags, reason_code, properties=None):
    """Callback ketika berhasil terhubung ke MQTT Broker."""
    if hasattr(reason_code, "is_failure") and reason_code.is_failure:
        logger.error(f"❌ Gagal terhubung ke MQTT Broker: {reason_code}")
        return

    logger.info(f"✅ Berhasil terhubung ke MQTT Broker ({settings.MQTT_BROKER_HOST}:{settings.MQTT_BROKER_PORT})")
    
    # Subscribe ke topic data & status
    topics = [
        (settings.MQTT_TOPIC_DATA, 0),
        (settings.MQTT_TOPIC_STATUS, 0),
    ]
    client.subscribe(topics)
    logger.info(f"📡 Men-subscribe topic: {settings.MQTT_TOPIC_DATA} & {settings.MQTT_TOPIC_STATUS}")


def on_message(client, userdata, msg):
    """Callback ketika menerima pesan/payload dari ESP32."""
    try:
        topic = msg.topic
        payload_str = msg.payload.decode("utf-8").strip()
        if not payload_str:
            return

        topic_parts = topic.split("/")
        device_id = topic_parts[1] if len(topic_parts) >= 2 else "esp32s3-01"

        # 1. Handle Status Topic ("online" / "offline")
        if topic.endswith("/status"):
            is_online = (payload_str.lower() == "online")
            if device_id not in latest_scales:
                latest_scales[device_id] = {
                    "device": device_id,
                    "weight": 0.0,
                    "unit": "gram",
                    "rssi": 0,
                    "uptime": 0,
                    "last_updated": datetime.now().isoformat(),
                    "is_online": is_online,
                }
            else:
                latest_scales[device_id]["is_online"] = is_online
                latest_scales[device_id]["last_updated"] = datetime.now().isoformat()

            logger.info(f"📡 Status Alat [{device_id}]: {payload_str}")
            return

        # 2. Handle Data Topic (JSON)
        payload_data = json.loads(payload_str)
        dev = payload_data.get("device", device_id)
        weight = float(payload_data.get("weight", 0.0))
        unit = payload_data.get("unit", "gram")
        rssi = int(payload_data.get("rssi", 0))
        uptime = int(payload_data.get("uptime", 0))

        # Update cache data timbangan
        latest_scales[dev] = {
            "device": dev,
            "weight": weight,
            "unit": unit,
            "rssi": rssi,
            "uptime": uptime,
            "last_updated": datetime.now().isoformat(),
            "is_online": True,
        }

    except Exception as e:
        logger.warning(f"⚠️ Error memproses pesan MQTT dari {msg.topic}: {e}")



def on_disconnect(client, userdata, disconnect_flags_or_rc, reason_code=None, properties=None):
    """Callback ketika terputus dari MQTT Broker."""
    logger.warning("⚠️ Terputus dari MQTT Broker. Mencoba menghubungkan kembali otomatis...")


def get_device_scale(device_id: str = "esp32s3-01") -> Dict[str, Any]:
    """Mengambil data timbangan realtime untuk device tertentu."""
    _mark_stale_scales()
    return latest_scales.get(
        device_id,
        {
            "device": device_id,
            "weight": 0.0,
            "unit": "gram",
            "rssi": 0,
            "uptime": 0,
            "last_updated": datetime.now().isoformat(),
            "is_online": False,
        },
    )


def get_all_scales() -> Dict[str, Dict[str, Any]]:
    """Mengambil semua data timbangan dari seluruh device."""
    _mark_stale_scales()
    return latest_scales


def start_mqtt():
    """Menginisialisasi dan memulai koneksi background MQTT Client."""
    global mqtt_client
    if not settings.MQTT_ENABLED:
        logger.info("ℹ️ MQTT dinonaktifkan di konfigurasi (MQTT_ENABLED=false).")
        return

    try:
        # Gunakan CallbackAPIVersion.VERSION2 untuk paho-mqtt 2.x
        try:
            mqtt_client = mqtt.Client(
                callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
                client_id="fastapi_smartwaste_backend",
            )
        except AttributeError:
            # Fallback untuk paho-mqtt 1.x
            mqtt_client = mqtt.Client(client_id="fastapi_smartwaste_backend")

        mqtt_client.on_connect = on_connect
        mqtt_client.on_message = on_message
        mqtt_client.on_disconnect = on_disconnect

        # Coba reconnect otomatis dengan backoff jika broker sempat mati.
        mqtt_client.reconnect_delay_set(min_delay=1, max_delay=30)

        logger.info(f"🔄 Menghubungkan ke MQTT Broker {settings.MQTT_BROKER_HOST}:{settings.MQTT_BROKER_PORT}...")
        mqtt_client.connect_async(
            host=settings.MQTT_BROKER_HOST,
            port=settings.MQTT_BROKER_PORT,
            keepalive=60,
        )
        mqtt_client.loop_start()

    except Exception as e:
        logger.error(f"❌ Tidak dapat memulai MQTT Client ({settings.MQTT_BROKER_HOST}): {e}")
        logger.info("ℹ️ Backend tetap berjalan normal menggunakan fallback mode.")


def stop_mqtt():
    """Menghentikan background thread MQTT saat aplikasi shutdown."""
    global mqtt_client
    if mqtt_client:
        try:
            logger.info("🛑 Menghentikan MQTT Client...")
            mqtt_client.loop_stop()
            mqtt_client.disconnect()
        except Exception:
            pass
