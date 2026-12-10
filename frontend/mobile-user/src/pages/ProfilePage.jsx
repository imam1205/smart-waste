import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyDeposits } from '../api/api';
import BottomNav from '../components/BottomNav';
import {
  Droplets,
  ChevronRight,
  UserCircle,
  Bell,
  HelpCircle,
  LogOut,
  Award,
  Scale,
  CalendarDays,
} from 'lucide-react';
import toast from 'react-hot-toast';
import './ProfilePage.css';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [deposits, setDeposits] = useState([]);

  useEffect(() => {
    fetchDeposits();

    // Polling ringan untuk memperbarui statistik setelah setoran baru masuk.
    const interval = setInterval(fetchDeposits, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchDeposits = async () => {
    try {
      const data = await getMyDeposits();
      setDeposits(data);
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Berhasil keluar');
    navigate('/', { replace: true });
  };

  // Stats
  const now = new Date();
  const thisMonth = deposits.filter((d) => {
    const dt = new Date(d.created_at);
    return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
  });

  const totalWeight = deposits.reduce((sum, d) => sum + d.weight, 0);
  const totalWeightKg = (totalWeight / 1000).toFixed(1);
  const monthlyWeight = thisMonth.reduce((sum, d) => sum + d.weight, 0);
  const monthlyWeightL = (monthlyWeight / 920).toFixed(1); // approx density conversion
  const totalReward = deposits.reduce((sum, d) => sum + d.reward_amount, 0);

  const menuItems = [
    { icon: UserCircle, label: 'Ubah Profil', id: 'menu-edit-profile' },
    { icon: Bell, label: 'Notifikasi', id: 'menu-notification' },
    { icon: HelpCircle, label: 'Bantuan', id: 'menu-help' },
  ];

  return (
    <div className="page" id="profile-page">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-header-brand">
          <Droplets size={20} />
          <span>JelantahKu</span>
        </div>

        <div className="profile-user-card animate-fade-in-up">
          <div className="avatar avatar-lg">
            {user?.nama?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h2 className="profile-name">{user?.nama || 'User'}</h2>
          <p className="profile-email">{user?.email || ''}</p>
          <div className="badge badge-success">
            <Award size={12} />
            Penyetor Aktif
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="page-content profile-content">
        {/* Stats */}
        <div className="profile-stats animate-fade-in-up delay-1">
          <div className="profile-stat-item">
            <div className="profile-stat-icon">
              <Scale size={18} />
            </div>
            <span className="profile-stat-value">{totalWeightKg} kg</span>
            <span className="profile-stat-label">Total Setoran</span>
          </div>
          <div className="profile-stat-divider" />
          <div className="profile-stat-item">
            <div className="profile-stat-icon">
              <CalendarDays size={18} />
            </div>
            <span className="profile-stat-value">{monthlyWeightL} L</span>
            <span className="profile-stat-label">Bulan Ini</span>
          </div>
          <div className="profile-stat-divider" />
          <div className="profile-stat-item">
            <div className="profile-stat-icon">
              <Award size={18} />
            </div>
            <span className="profile-stat-value">{deposits.length}</span>
            <span className="profile-stat-label">Reward Total</span>
          </div>
        </div>

        {/* Menu */}
        <div className="profile-menu animate-fade-in-up delay-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className="profile-menu-item" id={item.id}>
                <div className="profile-menu-icon">
                  <Icon size={20} />
                </div>
                <span className="profile-menu-label">{item.label}</span>
                <ChevronRight size={18} className="profile-menu-arrow" />
              </button>
            );
          })}
        </div>

        {/* Logout */}
        <button
          className="profile-logout animate-fade-in-up delay-3"
          onClick={handleLogout}
          id="btn-logout"
        >
          <LogOut size={20} />
          <span>Keluar</span>
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
