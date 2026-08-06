import { NavLink, useLocation } from 'react-router-dom';
import { Home, QrCode, Clock, User } from 'lucide-react';
import './BottomNav.css';

const navItems = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/qr', icon: QrCode, label: 'Setor' },
  { to: '/history', icon: Clock, label: 'Riwayat' },
  { to: '/profile', icon: User, label: 'Profil' },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="bottom-nav" id="bottom-navigation">
      <div className="bottom-nav-inner">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
              id={`nav-${item.label.toLowerCase()}`}
            >
              <div className={`bottom-nav-icon-wrapper ${isActive ? 'active' : ''}`}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className="bottom-nav-label">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
