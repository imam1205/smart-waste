import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyDeposits } from '../api/api';
import BottomNav from '../components/BottomNav';
import DepositProcessPage from './DepositProcessPage';
import DepositSuccessPage from './DepositSuccessPage';
import {
  Droplets,
  Scale,
  CheckCircle2,
  Clock,
  ArrowRight,
  Loader2,
  Sparkles,
  QrCode,
  Receipt,
} from 'lucide-react';
import './DepositPage.css';

export default function DepositPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [latestDeposit, setLatestDeposit] = useState(null);
  const [loading, setLoading] = useState(true);

  const statusParam = searchParams.get('status');

  useEffect(() => {
    fetchLatest();
  }, []);

  const fetchLatest = async () => {
    try {
      const data = await getMyDeposits();
      if (data && data.length > 0) {
        setLatestDeposit(data[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  // If query parameter asks for process or success, render directly
  if (statusParam === 'process' || statusParam === 'active') {
    return <DepositProcessPage />;
  }

  if (statusParam === 'success' || statusParam === 'completed') {
    return <DepositSuccessPage />;
  }

  if (loading) {
    return (
      <div className="page" id="deposit-page">
        <div className="page-header-flat">
          <div className="deposit-header-brand">
            <Droplets size={20} />
            <span>JelantahKu</span>
          </div>
        </div>
        <div className="loading-state">
          <Loader2 size={24} className="spinning" />
          <span>Memuat data setoran...</span>
        </div>
        <BottomNav />
      </div>
    );
  }

  if (!latestDeposit) {
    return (
      <div className="page" id="deposit-page">
        <div className="page-header-flat">
          <div className="deposit-header-brand">
            <Droplets size={20} />
            <span>JelantahKu</span>
          </div>
        </div>
        <div className="page-content">
          <div className="empty-state" style={{ paddingTop: '60px' }}>
            <Scale size={48} />
            <p>Belum Ada Setoran</p>
            <span>Mulai setor minyak jelantah Anda melalui QR Code untuk mendapatkan saldo reward</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', marginTop: '24px' }}>
              <button
                className="btn btn-primary btn-full btn-lg"
                onClick={() => navigate('/qr')}
                id="btn-setor-sekarang"
              >
                <QrCode size={20} />
                Tampilkan QR Code
              </button>
              <button
                className="btn btn-outline btn-full"
                onClick={() => navigate('/deposit/process')}
                id="btn-mulai-proses"
              >
                <Droplets size={18} />
                Buka Layar Penyetoran
              </button>
            </div>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  const weightKg = (latestDeposit.weight / 1000).toFixed(2);
  const formattedReward = new Intl.NumberFormat('id-ID').format(latestDeposit.reward_amount);
  const formattedDate = new Date(latestDeposit.created_at).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="page" id="deposit-page">
      {/* Header */}
      <div className="page-header-flat">
        <div className="deposit-header-brand">
          <Droplets size={20} />
          <span>JelantahKu</span>
        </div>
        <button
          className="btn-header-action"
          onClick={() => navigate('/deposit/success', { state: { deposit: latestDeposit } })}
          title="Lihat Struk Lengkap"
          style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          <Receipt size={16} />
        </button>
      </div>

      <div className="page-content deposit-content">
        <h2 className="deposit-title animate-fade-in-up">Ringkasan Setoran Terakhir</h2>
        <p className="deposit-subtitle animate-fade-in-up delay-1">
          Rincian transaksi penyetoran minyak jelantah Anda
        </p>

        {/* User Info */}
        <div className="deposit-user-info animate-fade-in-up delay-1">
          <div className="avatar avatar-sm">
            {user?.nama?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <span className="deposit-user-name">{user?.nama || 'Pelanggan'}</span>
            <span className="deposit-user-date">{formattedDate} WIB</span>
          </div>
        </div>

        {/* Weight Display */}
        <div className="deposit-weight-card animate-fade-in-up delay-2">
          <span className="deposit-weight-label">TOTAL TIMBANGAN</span>
          <div className="deposit-weight-value">
            <Scale size={28} />
            <span>{weightKg}</span>
            <small>kg</small>
          </div>
        </div>

        {/* Reward Badge */}
        <div className="deposit-reward-badge animate-fade-in-up delay-2">
          <Sparkles size={16} />
          <span>{weightKg} kg = +Rp {formattedReward} Masuk Saldo</span>
        </div>

        {/* Status Timeline */}
        <div className="deposit-status animate-fade-in-up delay-3">
          <h3 className="deposit-status-title">Status Penyetoran</h3>

          <div className="status-timeline">
            <div className="status-item completed">
              <div className="status-dot">
                <CheckCircle2 size={16} />
              </div>
              <div className="status-info">
                <span className="status-label">Verifikasi & Timbang</span>
                <span className="status-desc">Berhasil menimbang minyak di mesin kiosk</span>
              </div>
            </div>

            <div className="status-item completed">
              <div className="status-dot">
                <CheckCircle2 size={16} />
              </div>
              <div className="status-info">
                <span className="status-label">Validasi Data Mesin</span>
                <span className="status-desc">Data sensor tercatat di sistem</span>
              </div>
            </div>

            <div className="status-item completed">
              <div className="status-dot">
                <CheckCircle2 size={16} />
              </div>
              <div className="status-info">
                <span className="status-label">Saldo Reward Diterima</span>
                <span className="status-desc">Saldo otomatis terkredit ke akun</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px', marginBottom: '24px' }}>
          <button
            className="btn btn-primary btn-full btn-lg animate-fade-in-up delay-4"
            onClick={() => navigate('/deposit/success', { state: { deposit: latestDeposit } })}
            id="btn-lihat-struk-resmi"
          >
            <Receipt size={18} />
            Lihat Struk Digital Resmi
          </button>

          <button
            className="btn btn-outline btn-full animate-fade-in-up delay-4"
            onClick={() => navigate('/deposit/process')}
            id="btn-setor-lagi"
          >
            <Droplets size={18} />
            Setor Minyak Baru
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
