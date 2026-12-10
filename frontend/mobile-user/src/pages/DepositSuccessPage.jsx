import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyDeposits } from '../api/api';
import BottomNav from '../components/BottomNav';
import {
  Droplets,
  CheckCircle2,
  Receipt,
  Leaf,
  ArrowRight,
  ArrowDownToLine,
  Clock,
  Copy,
  Sparkles,
  Home,
  Check,
  Scale,
  Building2,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import './DepositSuccessPage.css';

// Dibaca langsung dari env agar Vite bisa membuang kode mode yang tidak dipakai
// saat build (tree-shaking).
const IS_SIMULATION = import.meta.env.VITE_APP_MODE === 'simulation';

export default function DepositSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refreshUser } = useAuth();

  const [deposit, setDeposit] = useState(location.state?.deposit || null);
  const [ratePerKg] = useState(location.state?.ratePerKg || 6000);
  const [loading, setLoading] = useState(!location.state?.deposit);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    refreshUser();
    if (!deposit) {
      fetchLatestDeposit();
    }
  }, []);

  const fetchLatestDeposit = async () => {
    try {
      const data = await getMyDeposits();
      if (data && data.length > 0) {
        setDeposit(data[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page" id="deposit-success-page">
        <div className="success-header-bar">
          <div className="success-brand">
            <Droplets size={18} />
            <span>JelantahKu</span>
          </div>
        </div>
        <div className="loading-state" style={{ paddingTop: 100 }}>
          <Loader2 size={28} className="spinning" />
          <span>Memuat bukti setoran...</span>
        </div>
        <BottomNav />
      </div>
    );
  }

  // Fallback default data if none exists
  const activeDeposit = deposit || {
    id: 1,
    id_storan_minyak: 1,
    weight: 2000,
    reward_amount: 12000,
    created_at: new Date().toISOString(),
  };

  const weightGram = activeDeposit.weight || 0;
  const weightKg = (weightGram / 1000).toFixed(2);
  const volumeLiter = ((weightGram / 1000) * 1.08).toFixed(2); // estimasi 1 kg minyak ~ 1.08 Liter
  const rewardAmount = activeDeposit.reward_amount || Math.round((weightGram / 1000) * ratePerKg);
  const formattedReward = new Intl.NumberFormat('id-ID').format(rewardAmount);
  const formattedUserBalance = user ? new Intl.NumberFormat('id-ID').format(user.balance) : '0';

  const trxId = activeDeposit.id_storan_minyak
    ? `STR-${String(activeDeposit.id_storan_minyak).padStart(6, '0')}`
    : `STR-${Date.now().toString().slice(-6)}`;

  const depositDate = new Date(activeDeposit.created_at || Date.now());
  const formattedDate = depositDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) + ' WIB';

  // Perhitungan dampak lingkungan
  const waterSavedLiters = Math.round(Number(weightKg) * 1000); // 1 kg minyak jelantah mencemari ~1.000 L air
  const biodieselPotential = (Number(weightKg) * 0.9).toFixed(1); // ~90% recovery rate

  const handleCopyReceipt = () => {
    const receiptText = `
🧾 STRUK PENYETORAN JELANTAHKU
No. Transaksi: ${trxId}
Tanggal: ${formattedDate}
Pelanggan: ${user?.nama || 'User'}
Berat Disetor: ${weightKg} kg (~${volumeLiter} Liter)
Tarif: Rp ${ratePerKg.toLocaleString('id-ID')}/kg
Reward Masuk: Rp ${formattedReward}
Status: Berhasil Terkredit
    `.trim();

    navigator.clipboard.writeText(receiptText);
    setCopied(true);
    toast.success('Rincian struk disalin ke clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="page" id="deposit-success-page">
      {/* Top Bar */}
      <div className="success-header-bar">
        <div className="success-brand">
          <Droplets size={18} />
          <span>JelantahKu</span>
        </div>
        <button
          className="btn-header-action"
          onClick={() => navigate('/home')}
          title="Kembali ke Beranda"
          id="btn-success-close"
        >
          <Home size={18} />
        </button>
      </div>

      {/* Hero Banner */}
      <div className="success-hero">
        <div className="celebration-wrapper">
          <div className="celebration-badge">
            <CheckCircle2 size={44} strokeWidth={2.5} />
            <Sparkles size={20} className="sparkle-icon sparkle-1" />
            <Sparkles size={16} className="sparkle-icon sparkle-2" />
          </div>
        </div>

        <h1 className="success-title animate-fade-in-up">Setoran Berhasil!</h1>
        <p className="success-subtitle animate-fade-in-up delay-1">
          Minyak jelantah kamu telah berhasil ditimbang dan saldo reward sudah masuk ke dompetmu.
        </p>
      </div>

      {/* Main Content */}
      <div className="page-content">
        {IS_SIMULATION && (
          <div style={{
            background: '#FEF3C7',
            border: '1px solid #FDE68A',
            color: '#92400E',
            borderRadius: 12,
            padding: '10px 14px',
            fontSize: 11,
            lineHeight: 1.5,
            marginBottom: 12,
            textAlign: 'left',
          }}>
            <strong>MODE SIMULASI.</strong> Struk ini dihasilkan dari alur demo,
            bukan dari mesin kiosk fisik.
          </div>
        )}

        {/* Hero Reward Card */}
        <div className="success-hero-card animate-fade-in-up delay-1">
          <span className="hero-reward-tag">TOTAL REWARD DITERIMA</span>
          <div className="hero-reward-value">
            <span>+Rp {formattedReward}</span>
          </div>
          <div className="hero-weight-pill">
            <Scale size={15} />
            <span>{weightKg} kg</span>
            <span style={{ opacity: 0.6 }}>•</span>
            <span>~{volumeLiter} L</span>
          </div>
        </div>

        {/* Digital Receipt Card */}
        <div className="receipt-card animate-fade-in-up delay-2">
          <div className="receipt-header">
            <span className="receipt-title">
              <Receipt size={15} /> Struk Penyetoran Resmi
            </span>
            <span className="receipt-status-pill">
              <Check size={11} strokeWidth={3} /> Selesai
            </span>
          </div>

          <div className="receipt-body">
            <div className="receipt-row">
              <span className="receipt-label">No. Transaksi</span>
              <span className="receipt-value" style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                {trxId}
              </span>
            </div>

            <div className="receipt-row">
              <span className="receipt-label">Waktu & Tanggal</span>
              <span className="receipt-value">{formattedDate}</span>
            </div>

            <div className="receipt-row">
              <span className="receipt-label">Lokasi Penyetoran</span>
              <span className="receipt-value">Smart Kiosk Unit #01</span>
            </div>

            <div className="receipt-row">
              <span className="receipt-label">Nama Pelanggan</span>
              <span className="receipt-value">{user?.nama || 'Pelanggan JelantahKu'}</span>
            </div>

            <div className="receipt-divider" />

            <div className="receipt-row">
              <span className="receipt-label">Berat Bersih</span>
              <span className="receipt-value">{weightKg} kg</span>
            </div>

            <div className="receipt-row">
              <span className="receipt-label">Tarif Minyak</span>
              <span className="receipt-value">Rp {ratePerKg.toLocaleString('id-ID')} / kg</span>
            </div>

            <div className="receipt-divider" />

            <div className="receipt-total-row">
              <span className="receipt-total-label">Total Saldo Masuk</span>
              <span className="receipt-total-value">Rp {formattedReward}</span>
            </div>

            <div className="receipt-row" style={{ marginTop: 4 }}>
              <span className="receipt-label" style={{ fontSize: 12 }}>Saldo Akun Terkini</span>
              <span className="receipt-value" style={{ color: 'var(--color-primary)', fontSize: 13 }}>
                Rp {formattedUserBalance}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="receipt-footer-btn"
            onClick={handleCopyReceipt}
            id="btn-copy-receipt"
          >
            {copied ? (
              <>
                <Check size={14} style={{ color: 'var(--color-success)' }} />
                Rincian Tersalin
              </>
            ) : (
              <>
                <Copy size={14} />
                Salin Rincian Struk
              </>
            )}
          </button>
        </div>

        {/* Eco Contribution Card */}
        <div className="eco-impact-card animate-fade-in-up delay-3">
          <div className="eco-impact-header">
            <Leaf size={18} />
            <span>Kontribusi Hijau Kamu 🌱</span>
          </div>

          <div className="eco-impact-grid">
            <div className="eco-stat-box">
              <span className="eco-stat-val">{waterSavedLiters.toLocaleString('id-ID')} L</span>
              <span className="eco-stat-desc">Air bersih terlindungi dari polusi</span>
            </div>

            <div className="eco-stat-box">
              <span className="eco-stat-val">{biodieselPotential} L</span>
              <span className="eco-stat-desc">Potensi Biodiesel ramah lingkungan</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="success-actions animate-fade-in-up delay-4">
          <button
            className="btn-withdraw-action"
            onClick={() => navigate('/withdraw')}
            id="btn-success-withdraw"
          >
            <ArrowDownToLine size={18} />
            Tarik Saldo Sekarang
          </button>

          <button
            className="btn-home-action"
            onClick={() => navigate('/home')}
            id="btn-success-home"
          >
            <Home size={18} />
            Kembali ke Beranda
            <ArrowRight size={18} />
          </button>

          <button
            className="btn-history-action"
            onClick={() => navigate('/history')}
            id="btn-success-history"
          >
            <Clock size={16} />
            Lihat Riwayat Transaksi
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
