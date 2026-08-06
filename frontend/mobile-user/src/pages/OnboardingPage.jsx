import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Droplets, Leaf, Coins } from 'lucide-react';
import './OnboardingPage.css';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleContinue = () => {
    if (token) {
      navigate('/home');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="onboarding-page" id="onboarding-page">
      <div className="onboarding-bg-shapes">
        <div className="shape shape-1" />
        <div className="shape shape-2" />
        <div className="shape shape-3" />
      </div>

      <div className="onboarding-content">
        <div className="onboarding-illustration animate-float">
          <div className="illustration-circle">
            <div className="illustration-inner">
              <div className="illustration-icon-group">
                <div className="illust-icon illust-droplet">
                  <Droplets size={32} />
                </div>
                <div className="illust-icon illust-leaf">
                  <Leaf size={28} />
                </div>
                <div className="illust-icon illust-coins">
                  <Coins size={24} />
                </div>
              </div>
              <div className="illustration-phone">
                <div className="phone-screen">
                  <div className="phone-qr">
                    <div className="qr-dot" /><div className="qr-dot" /><div className="qr-dot" />
                    <div className="qr-dot" /><div className="qr-dot" /><div className="qr-dot" />
                    <div className="qr-dot" /><div className="qr-dot" /><div className="qr-dot" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="onboarding-text animate-fade-in-up delay-2">
          <h1 className="onboarding-title">
            Setorkan,<br />
            Dapatkan <span className="highlight">Reward!</span>
          </h1>
          <p className="onboarding-subtitle">
            Ubah minyak jelantah kamu menjadi pundi saldo e-wallet
          </p>
        </div>

        <div className="onboarding-features animate-fade-in-up delay-3">
          <div className="feature-item">
            <div className="feature-icon">
              <Droplets size={18} />
            </div>
            <span>Setor Minyak Jelantah</span>
          </div>
          <div className="feature-item">
            <div className="feature-icon">
              <Coins size={18} />
            </div>
            <span>Dapatkan Saldo Digital</span>
          </div>
          <div className="feature-item">
            <div className="feature-icon">
              <Leaf size={18} />
            </div>
            <span>Jaga Lingkungan</span>
          </div>
        </div>

        <button
          className="btn btn-primary btn-full btn-lg onboarding-btn animate-fade-in-up delay-4"
          onClick={handleContinue}
          id="btn-continue"
        >
          Lanjut
        </button>
      </div>
    </div>
  );
}
