"""Script untuk membuat akun admin."""
import sys
import os

sys.path.append(os.path.dirname(__file__))

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.core.database import SessionLocal, engine, Base
from app.models.user import User

# Pastikan tabel terbuat
Base.metadata.create_all(bind=engine)

# Hash password menggunakan bcrypt langsung
import bcrypt

password = "admin123"
hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

db = SessionLocal()
try:
    existing = db.query(User).filter_by(username="admin").first()
    if existing:
        existing.password = hashed
        db.commit()
        print("✅ Admin password updated!")
        print(f"   Username: admin")
        print(f"   Password: admin123")
    else:
        admin = User(
            username="admin",
            email="admin@smartwaste.id",
            password=hashed,
            role="admin",
            id_pelanggan=None,
        )
        db.add(admin)
        db.commit()
        print("✅ Admin account created!")
        print(f"   Username: admin")
        print(f"   Password: admin123")
finally:
    db.close()
