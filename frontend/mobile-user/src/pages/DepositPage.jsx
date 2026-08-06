import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyDeposits } from '../api/api';
import BottomNav from '../components/BottomNav';
import {
  Droplets,
  Scale,
  CheckCircle2,
  Clock,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import './DepositPage.css';

export default function DepositPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [latestDeposit, setLatestDeposit] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatest();
  }, []);

  const fetchLatest = async () => {
    try {
      const data = await getMyDeposits();
      if (data.length > 0) {
        setLatestDeposit(data[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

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
          <span>Memuat data...</span>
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
          <div className="empty-state" style={{ paddingTop: '80px' }}>
            <Scale size={48} />
            <p>Belum Ada Setoran</p>
            <span>Setor minyak jelantah melalui QR code untuk melihat konfirmasi di sini</span>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/qr')}
              style={{ marginTop: '20px' }}
            >
              Setor Sekarang
            </button>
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
      </div>

      <div className="page-content deposit-content">
        <h2 className="deposit-title animate-fade-in-up">Konfirmasi Setoran</h2>
        <p className="deposit-subtitle animate-fade-in-up delay-1">
          Pastikan detail berat timbangan sesuai sebelum mengisi data
        </p>

        {/* User Info */}
        <div className="deposit-user-info animate-fade-in-up delay-1">
          <div className="avatar avatar-sm">
            {user?.nama?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <span className="deposit-user-name">{user?.nama || 'User'}</span>
            <span className="deposit-user-date">{formattedDate}</span>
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
          <CheckCircle2 size={16} />
          <span>{weightKg} kg = Rp {formattedReward} saldo</span>
        </div>

        {/* Status */}
        <div className="deposit-status animate-fade-in-up delay-3">
          <h3 className="deposit-status-title">Status Proses</h3>

          <div className="status-timeline">
            <div className="status-item completed">
              <div className="status-dot">
                <CheckCircle2 size={16} />
              </div>
              <div className="status-info">
                <span className="status-label">Timbang</span>
                <span className="status-desc">Berhasil menimbang minyak</span>
              </div>
            </div>

            <div className="status-item completed">
              <div className="status-dot">
                <CheckCircle2 size={16} />
              </div>
              <div className="status-info">
                <span className="status-label">Kirim Data</span>
                <span className="status-desc">Menunggu konfirmasi mesin</span>
              </div>
            </div>

            <div className="status-item completed">
              <div className="status-dot">
                <CheckCircle2 size={16} />
              </div>
              <div className="status-info">
                <span className="status-label">Reward Masuk</span>
                <span className="status-desc">Saldo telah ditambahkan</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <button
          className="btn btn-primary btn-full btn-lg animate-fade-in-up delay-4"
          onClick={() => navigate('/home')}
          id="btn-setor-selesai"
        >
          Kembali ke Home
          <ArrowRight size={18} />
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
