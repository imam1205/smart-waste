"""
backend/test_mqtt_simulator.py
Script simulasi untuk mengirim pesan MQTT seperti ESP32-S3 asli.
Berguna untuk menguji integrasi antara Mosquitto Broker, Backend FastAPI, dan UI Mobile.

Jalankan dengan:
python test_mqtt_simulator.py [IP_BROKER]
"""
import sys
import time
import json
import random
import paho.mqtt.client as mqtt

BROKER_HOST = sys.argv[1] if len(sys.argv) > 1 else "192.168.100.148"
BROKER_PORT = 1883
TOPIC = "loadcell/esp32s3-01/data"

def main():
    print("=" * 60)
    print("  ESP32-S3 Load Cell MQTT Simulator")
    print(f"  Target Broker: {BROKER_HOST}:{BROKER_PORT}")
    print(f"  Publish Topic: {TOPIC}")
    print("=" * 60)

    try:
        try:
            client = mqtt.Client(callback_api_version=mqtt.CallbackAPIVersion.VERSION2, client_id="esp32_simulator")
        except AttributeError:
            client = mqtt.Client(client_id="esp32_simulator")

        client.connect(BROKER_HOST, BROKER_PORT, 60)
        print("✅ Terhubung ke MQTT Broker! Mulai menyimulasikan penuangan minyak...\n")

        current_weight = 0.0

        for i in range(1, 25):
            # Simulasi berat bertambah secara berkala (50g - 150g per detik)
            current_weight += random.uniform(80.0, 150.0)
            payload = {
                "device": "esp32s3-01",
                "weight": round(current_weight, 2),
                "unit": "gram",
                "rssi": -55 + random.randint(-3, 3),
                "uptime": i * 2,
            }

            msg_json = json.dumps(payload)
            client.publish(TOPIC, msg_json)
            print(f"[{time.strftime('%H:%M:%S')}] Published: {msg_json}")
            time.sleep(1.2)

        print("\n✅ Simulasi selesai! Berat akhir:", round(current_weight, 2), "gram")
        client.disconnect()

    except Exception as e:
        print(f"❌ Gagal menghubungkan ke broker ({BROKER_HOST}:{BROKER_PORT}): {e}")
        print("Pastikan Mosquitto broker aktif dan IP dapat di-ping.")

if __name__ == "__main__":
    main()
