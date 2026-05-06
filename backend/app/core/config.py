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


settings = Settings()
