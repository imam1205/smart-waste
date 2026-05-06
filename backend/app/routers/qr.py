from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.crud.qr_token import create_qr_token
from app.models.user import User
from app.schemas.qr_token import QRTokenResponse

router = APIRouter(prefix="/qr", tags=["QR Code"])


@router.post(
    "/generate",
    response_model=QRTokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Generate QR Token",
    description="Menghasilkan UUID unik sekali pakai untuk proses deposit minyak jelantah. "
    "Token berlaku selama 15 menit. Memerlukan JWT authentication.",
)
def generate_qr_token(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Generate QR token untuk user yang sedang login.
    
    Token ini akan:
    - Disimpan di database dengan status 'active'
    - Berlaku selama 15 menit sejak dibuat
    - Hanya bisa digunakan sekali (single-use)
    
    User harus menunjukkan QR code berisi token ini ke mesin deposit.
    
    **Autentikasi diperlukan**: Bearer Token (JWT)
    """
    qr_token = create_qr_token(db, user_id=current_user.id)
    return qr_token
