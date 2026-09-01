import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://root:Root%401234@localhost:3306/smart_waste"
    )
    SECRET_KEY: str = os.getenv(
        "SECRET_KEY",
        "smartwaste_jelantah_secret_key_2026_very_secure"
    )
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
    )
    REWARD_PER_GRAM: float = float(os.getenv("REWARD_PER_GRAM", "10"))

    # MQTT Settings
    MQTT_BROKER_HOST: str = os.getenv("MQTT_BROKER_HOST", "192.168.100.148")
    MQTT_BROKER_PORT: int = int(os.getenv("MQTT_BROKER_PORT", "1883"))
    MQTT_TOPIC_DATA: str = os.getenv("MQTT_TOPIC_DATA", "loadcell/+/data")
    MQTT_TOPIC_STATUS: str = os.getenv("MQTT_TOPIC_STATUS", "loadcell/+/status")
    MQTT_ENABLED: bool = os.getenv("MQTT_ENABLED", "true").lower() in ("true", "1", "yes")


settings = Settings()

