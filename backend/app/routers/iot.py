from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.crud.qr_token import get_qr_token_by_token, get_qr_token_by_id, expire_qr_token
from app.crud.user import get_user_by_id, update_balance
from app.crud.deposit import create_deposit
from app.schemas.qr_token import QRValidateRequest, QRValidateResponse
from app.schemas.deposit import DepositCreate, DepositCompleteResponse, DepositResponse

router = APIRouter(prefix="/iot", tags=["IoT Device"])


@router.post(
    "/validate-qr",
    response_model=QRValidateResponse,
    summary="Validasi QR Token (IoT)",
    description="Endpoint khusus untuk ESP32/Raspberry Pi. "
    "Menerima token UUID dari QR code yang di-scan, memvalidasi apakah "
    "statusnya masih 'active' dan belum kedaluwarsa.",
)
def validate_qr(
    request: QRValidateRequest,
    db: Session = Depends(get_db),
):
    """
    Validasi QR token dari perangkat IoT.
    
    Proses validasi:
    1. Cari token di database berdasarkan UUID string
    2. Cek apakah token masih berstatus 'active'
    3. Cek apakah token belum melewati waktu kedaluwarsa (15 menit)
    
    **Endpoint ini diakses oleh ESP32/Raspberry Pi**, bukan oleh aplikasi mobile.
    """
    # Cari token di database
    qr_token = get_qr_token_by_token(db, token_str=request.token)

    if not qr_token:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="QR token tidak ditemukan",
        )

    # Cek apakah token sudah pernah digunakan (expired)
    if qr_token.status == "expired":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="QR token sudah digunakan",
        )

    # Cek apakah token masih berlaku (belum melewati waktu kedaluwarsa)
    if not qr_token.is_valid():
        # Auto-expire token yang sudah melewati waktu
        expire_qr_token(db, qr_token.id)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="QR token sudah kedaluwarsa",
        )

    return QRValidateResponse(
        valid=True,
        user_id=qr_token.user_id,
        message="QR token valid, silakan lanjutkan proses deposit",
    )


@router.post(
    "/complete-deposit",
    response_model=DepositCompleteResponse,
    summary="Selesaikan Deposit (IoT)",
    description="Menerima data deposit dari mesin IoT setelah proses penimbangan "
    "minyak jelantah selesai. Menghitung insentif, memperbarui saldo user, "
    "dan mencatat transaksi.",
)
def complete_deposit(
    deposit_data: DepositCreate,
    db: Session = Depends(get_db),
):
    """
    Selesaikan proses deposit minyak jelantah.
    
    Proses:
    1. Validasi QR token masih aktif
    2. Validasi user exists
    3. Hitung reward: berat (gram) × Rp10/gram
    4. Ubah status QR token menjadi 'expired'
    5. Tambah saldo user
    6. Catat transaksi di tabel deposits
    
    **Endpoint ini diakses oleh ESP32/Raspberry Pi** setelah proses
    penimbangan minyak jelantah selesai.
    """
    # 1. Validasi QR token
    qr_token = get_qr_token_by_id(db, token_id=deposit_data.qr_token_id)
    if not qr_token:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="QR token tidak ditemukan",
        )

    if qr_token.status == "expired":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="QR token sudah digunakan atau kedaluwarsa",
        )

    if not qr_token.is_valid():
        expire_qr_token(db, qr_token.id)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="QR token sudah kedaluwarsa",
        )

    # 2. Validasi user
    user = get_user_by_id(db, user_id=deposit_data.user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User tidak ditemukan",
        )

    # 3. Validasi bahwa token milik user yang benar
    if qr_token.user_id != deposit_data.user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="QR token bukan milik user ini",
        )

    # 4. Hitung reward: 1 gram = Rp10 (configurable via REWARD_PER_GRAM)
    reward_amount = deposit_data.weight * settings.REWARD_PER_GRAM

    # 5. Expire QR token (sekali pakai)
    expire_qr_token(db, qr_token.id)

    # 6. Update saldo user
    updated_user = update_balance(db, user_id=user.id, amount=reward_amount)

    # 7. Catat transaksi deposit
    deposit = create_deposit(
        db,
        user_id=user.id,
        qr_token_id=qr_token.id,
        weight=deposit_data.weight,
        reward_amount=reward_amount,
    )

    return DepositCompleteResponse(
        success=True,
        message=f"Deposit berhasil! {deposit_data.weight}g minyak jelantah = Rp{reward_amount:,.0f}",
        deposit=DepositResponse.model_validate(deposit),
        new_balance=updated_user.balance,
    )
