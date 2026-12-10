import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyDeposits } from '../api/api';
import BottomNav from '../components/BottomNav';
import TransactionCard from '../components/TransactionCard';
import { Droplets, Loader2, TrendingUp } from 'lucide-react';
import './HistoryPage.css';

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'month', label: 'Bulanan' },
  { key: 'week', label: 'Minggu Ini' },
  { key: 'today', label: 'Harian' },
];

export default function HistoryPage() {
  const { user } = useAuth();
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    fetchDeposits();

    // Pantau setoran baru dari mesin kiosk secara berkala.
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

  // Filter logic
  const now = new Date();
  const filtered = deposits.filter((d) => {
    const dt = new Date(d.created_at);
    switch (activeFilter) {
      case 'month':
        return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
      case 'week': {
        const weekAgo = new Date(now);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return dt >= weekAgo;
      }
      case 'today':
        return dt.toDateString() === now.toDateString();
      default:
        return true;
    }
  });

  const totalWeight = filtered.reduce((sum, d) => sum + d.weight, 0);
  const totalWeightKg = (totalWeight / 1000).toFixed(1);
  const totalReward = filtered.reduce((sum, d) => sum + d.reward_amount, 0);

  return (
    <div className="page" id="history-page">
      {/* Header */}
      <div className="history-header">
        <div className="history-header-top">
          <div className="history-header-brand">
            <Droplets size={20} />
            <span>JelantahKu</span>
          </div>
          <h1 className="history-title">Riwayat Transaksi</h1>
          <p className="history-subtitle">Pantau kontribusi dan hadiah harian mu</p>
        </div>

        {/* Filter Tabs */}
        <div className="tabs history-tabs">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`tab ${activeFilter === f.key ? 'active' : ''}`}
              onClick={() => setActiveFilter(f.key)}
              id={`tab-${f.key}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Summary Card */}
        <div className="history-summary">
          <div className="history-summary-main">
            <span className="history-summary-label">Total setoran saat ini:</span>
            <h2 className="history-summary-value">{totalWeightKg} <small>kg</small></h2>
          </div>
          <div className="history-summary-reward">
            <TrendingUp size={14} />
            <span>Rp {new Intl.NumberFormat('id-ID').format(totalReward)}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="page-content history-content">
        {loading ? (
          <div className="loading-state">
            <Loader2 size={24} className="spinning" />
            <span>Memuat riwayat...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Droplets size={40} />
            <p>Tidak ada transaksi</p>
            <span>Belum ada setoran untuk periode ini</span>
          </div>
        ) : (
          <div className="transaction-list">
            {/* Group by month */}
            {filtered.map((deposit, idx) => (
              <TransactionCard key={deposit.id} deposit={deposit} index={idx} />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
