from sqlalchemy import Column, Integer, String, Float, DateTime, Enum
from sqlalchemy.sql import func
from app.core.database import Base
import enum


class DeviceStatus(str, enum.Enum):
    normal = "normal"
    penuh = "penuh"
    perlu_ganti = "perlu_ganti"


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, default="Perangkat Utama")
    location = Column(String(200), nullable=True)
    current_weight = Column(Float, default=0.0)       # gram, berat saat ini
    capacity = Column(Float, default=16000.0)          # gram, kapasitas maks (16 kg)
    status = Column(
        Enum(DeviceStatus),
        default=DeviceStatus.normal,
        nullable=False
    )
    last_updated = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    @property
    def fill_percentage(self):
        if self.capacity == 0:
            return 0
        return round((self.current_weight / self.capacity) * 100, 1)

    @property
    def is_full(self):
        return self.current_weight >= self.capacity
