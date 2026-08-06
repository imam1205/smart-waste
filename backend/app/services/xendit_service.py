"""
app/services/xendit_service.py
Semua komunikasi dengan Xendit API ada di sini.
"""
import httpx
import uuid
import os
from typing import Optional

# ── Konfigurasi ───────────────────────────────────────────────────────────────
# Simpan di .env — jangan hardcode di kode produksi!
XENDIT_SECRET_KEY = os.getenv("XENDIT_SECRET_KEY", "xnd_development_XXXXXXXXXXXXXXXX")
XENDIT_BASE_URL   = "https://api.xendit.co"

# Minimal penarikan Rp10.000 (sesuai limit Xendit)
MIN_WITHDRAWAL    = 10_000
# Maksimal penarikan sekali transaksi
MAX_WITHDRAWAL    = 10_000_000


# ── Map nama e-wallet ke channel_code Xendit ─────────────────────────────────
EWALLET_CHANNEL_MAP = {
    "OVO":        "OVO",
    "GOPAY":      "GOPAY",
    "DANA":       "DANA",
    "SHOPEEPAY":  "SHOPEEPAY",
    "LINKAJA":    "LINKAJA",
}


def _auth() -> tuple:
    """Basic auth: (api_key, password_kosong)"""
    return (XENDIT_SECRET_KEY, "")


async def create_ewallet_disbursement(
    reference_id: str,
    amount: float,
    ewallet_type: str,
    phone_number: str,
    description: str = "Penarikan reward Smart Waste",
) -> dict:
    """
    Kirim disbursement ke e-wallet via Xendit Disbursements v2 API.
    Dokumentasi: https://developers.xendit.co/api-reference/#create-disbursement
    
    Returns dict berisi:
      - xendit_id   : ID disbursement dari Xendit
      - status      : PENDING / COMPLETED / FAILED
      - raw         : response lengkap dari Xendit
    """
    channel_code = EWALLET_CHANNEL_MAP.get(ewallet_type.upper())
    if not channel_code:
        raise ValueError(f"E-wallet '{ewallet_type}' tidak didukung")

    # Xendit membutuhkan nomor dalam format internasional untuk beberapa channel
    phone = _normalize_phone(phone_number)

    payload = {
        "external_id": reference_id,
        "amount": int(amount),
        "bank_code": channel_code,
        "account_holder_name": "Smart Waste User",
        "account_number": phone,
        "description": description,
    }

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            f"{XENDIT_BASE_URL}/disbursements",
            json=payload,
            auth=_auth(),
            headers={"Content-Type": "application/json"},
        )

    data = resp.json()

    if resp.status_code not in (200, 201):
        error_msg = data.get("message") or data.get("error_code") or "Xendit error"
        raise XenditError(error_msg, data)

    return {
        "xendit_id": data.get("id"),
        "status":    data.get("status", "PENDING"),
        "raw":       data,
    }


async def get_disbursement_status(xendit_id: str) -> dict:
    """Cek status disbursement yang sudah dibuat."""
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(
            f"{XENDIT_BASE_URL}/disbursements/{xendit_id}",
            auth=_auth(),
        )
    data = resp.json()
    if resp.status_code != 200:
        raise XenditError(data.get("message", "Gagal cek status"), data)
    return {
        "xendit_id": data.get("id"),
        "status":    data.get("status"),
        "raw":       data,
    }


def _normalize_phone(phone: str) -> str:
    """Konversi 08xx → 628xx tanpa tanda plus"""
    phone = phone.strip().replace(" ", "").replace("-", "").replace("+", "")
    if phone.startswith("0"):
        return "62" + phone[1:]
    return phone


def map_xendit_status(xendit_status: str) -> str:
    """
    Map status Xendit ke status internal:
    COMPLETED → completed
    FAILED / CANCELLED → failed
    PENDING / ACCEPTED → processing
    """
    s = (xendit_status or "").upper()
    if s == "COMPLETED":
        return "completed"
    if s in ("FAILED", "CANCELLED"):
        return "failed"
    return "processing"


class XenditError(Exception):
    def __init__(self, message: str, raw: Optional[dict] = None):
        super().__init__(message)
        self.raw = raw or {}
