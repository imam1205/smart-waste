import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyDeposits } from '../api/api';
import BottomNav from '../components/BottomNav';
import TransactionCard from '../components/TransactionCard';
import {
  Bell,
  Wallet,
  ArrowDownToLine,
  ChevronRight,
  Droplets,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import './HomePage.css';

// Dibaca langsung dari env agar Vite bisa membuang kode mode yang tidak dipakai
// saat build (tree-shaking).
const IS_SIMULATION = import.meta.env.VITE_APP_MODE === 'simulation';

export default function HomePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshUser();
    fetchDeposits();

    // Polling ringan agar jumlah setoran dan saldo ikut terbarui
    // ketika mesin kiosk menyimpan setoran baru.
    const interval = setInterval(fetchDeposits, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchDeposits = async () => {
    try {
      const data = await getMyDeposits();
      setDeposits(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  // Hitung statistik
  const now = new Date();
  const thisMonth = deposits.filter((d) => {
    const dt = new Date(d.created_at);
    return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
  });

  const totalWeightMonth = thisMonth.reduce((sum, d) => sum + d.weight, 0);
  const totalWeightMonthKg = (totalWeightMonth / 1000).toFixed(1);
  const totalRewardMonth = thisMonth.reduce((sum, d) => sum + d.reward_amount, 0);

  const totalWeightAll = deposits.reduce((sum, d) => sum + d.weight, 0);
  const totalWeightAllKg = (totalWeightAll / 1000).toFixed(1);

  const formattedBalance = user
    ? new Intl.NumberFormat('id-ID').format(user.balance)
    : '0';

  const recentDeposits = deposits.slice(0, 3);

  const firstName = user?.nama?.split(' ')[0] || 'User';

  return (
    <div className="page" id="home-page">
      {/* ─── Header ──────────────────────────────────────────────── */}
      <div className="home-header">
        <div className="home-header-top">
          <div>
            <p className="home-greeting">
              Halo, {firstName}! 👋{' '}
              {IS_SIMULATION && (
                <span style={{
                  display: 'inline-block',
                  background: '#FEF3C7',
                  color: '#92400E',
                  border: '1px solid #FDE68A',
                  borderRadius: 999,
                  padding: '1px 8px',
                  fontSize: 10,
                  fontWeight: 700,
                  verticalAlign: 'middle',
                }}>
                  SIMULASI
                </span>
              )}
            </p>
          </div>
          <button className="home-notification" id="btn-notification">
            <Bell size={22} />
            <span className="notification-dot" />
          </button>
        </div>

        {/* Saldo Card */}
        <div className="saldo-card animate-fade-in-up">
          <div className="saldo-label">
            <Wallet size={16} />
            <span>Saldo Deposit</span>
          </div>
          <h2 className="saldo-amount">Rp {formattedBalance}</h2>
          <div className="saldo-actions">
            <button className="saldo-btn" id="btn-tarik-saldo" onClick={() => navigate('/withdraw')}>
              <ArrowDownToLine size={16} />
              Tarik Saldo
            </button>
          </div>
        </div>
      </div>

      {/* ─── Content ─────────────────────────────────────────────── */}
      <div className="page-content home-content">
        {/* Setor Button */}
        <button
          className="btn btn-primary btn-full setor-btn animate-fade-in-up delay-1"
          onClick={() => navigate('/qr')}
          id="btn-setor-sekarang"
        >
          <Droplets size={20} />
          Setor Sekarang
        </button>

        {/* Stats */}
        <div className="home-stats animate-fade-in-up delay-2">
          <div className="stat-card">
            <span className="stat-label">Total Setoran</span>
            <span className="stat-value">{totalWeightAllKg} <small>kg</small></span>
            <span className="stat-sub">Keseluruhan</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Bulan Ini</span>
            <span className="stat-value">{totalWeightMonthKg} <small>kg</small></span>
            <span className="stat-sub">
              <TrendingUp size={12} /> Rp {new Intl.NumberFormat('id-ID').format(totalRewardMonth)}
            </span>
          </div>
        </div>

        {/* Aktivitas Terbaru */}
        <div className="home-section animate-fade-in-up delay-3">
          <div className="section-header">
            <h3 className="section-title">Aktivitas Terbaru</h3>
            <button
              className="section-link"
              onClick={() => navigate('/history')}
              id="btn-lihat-semua"
            >
              Lihat Semua <ChevronRight size={16} />
            </button>
          </div>

          {loading ? (
            <div className="loading-state">
              <Loader2 size={24} className="spinning" />
              <span>Memuat data...</span>
            </div>
          ) : recentDeposits.length === 0 ? (
            <div className="empty-state">
              <Droplets size={40} />
              <p>Belum ada aktivitas</p>
              <span>Setor minyak jelantah untuk mulai mendapatkan reward!</span>
            </div>
          ) : (
            <div className="transaction-list">
              {recentDeposits.map((deposit, idx) => (
                <TransactionCard key={deposit.id} deposit={deposit} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
