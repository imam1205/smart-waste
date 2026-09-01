import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { generateQRToken } from '../api/api';
import { QRCodeSVG } from 'qrcode.react';
import BottomNav from '../components/BottomNav';
import { X, RefreshCw, Timer, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './QRCodePage.css';

export default function QRCodePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await generateQRToken();
      setQrData(data);
      setGenerated(true);
      toast.success('QR Code berhasil dibuat!');
    } catch (err) {
      toast.error(err.message || 'Gagal generate QR');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setGenerated(false);
    setQrData(null);
    await handleGenerate();
  };

  return (
    <div className="page" id="qr-page">
      {/* Header */}
      <div className="page-header-flat">
        <button className="header-back" onClick={() => navigate('/home')}>
          <X size={22} />
        </button>
        <h1 className="header-title">Kode QR Saya</h1>
        <div style={{ width: 40 }} />
      </div>

      <div className="page-content qr-content">
        {!generated ? (
          /* Pre-generate state */
          <div className="qr-generate-state animate-fade-in-up">
            <div className="qr-illustration">
              <div className="qr-placeholder">
                <div className="qr-placeholder-grid">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="qr-placeholder-dot" />
                  ))}
                </div>
              </div>
            </div>
            <h2 className="qr-generate-title">Generate QR Code</h2>
            <p className="qr-generate-desc">
              Buat kode QR sekali pakai untuk proses setor minyak jelantah di mesin deposit
            </p>
            <button
              className="btn btn-primary btn-full btn-lg"
              onClick={handleGenerate}
              disabled={loading}
              id="btn-generate-qr"
            >
              {loading ? (
                <span className="btn-loading">
                  <Loader2 size={20} className="spinning" />
                  Membuat QR...
                </span>
              ) : 'Buat Kode QR'}
            </button>
          </div>
        ) : (
          /* QR Display state */
          <div className="qr-display animate-fade-in-up">
            <div className="qr-card">
              <div className="qr-card-inner">
                <QRCodeSVG
                  value={qrData?.token || ''}
                  size={280}
                  level="M"
                  bgColor="transparent"
                  fgColor="#1B6B3A"
                  includeMargin={false}
                />
              </div>

              <div className="qr-user-info">
                <div className="avatar avatar-sm">
                  {user?.nama?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <h3 className="qr-user-name">{user?.nama || 'User'}</h3>
                  <span className="qr-user-id">#{user?.id?.toString().padStart(5, '0')}</span>
                </div>
              </div>
            </div>

            <div className="qr-timer">
              <Timer size={16} />
              <span>Berlaku 15 menit (1x pakai)</span>
            </div>

            <div className="qr-waiting-box" style={{
              background: '#E8F5EC',
              border: '1px solid #A7F3D0',
              borderRadius: '12px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px',
            }}>
              <span className="kiosk-status-dot" style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#10B981',
                boxShadow: '0 0 8px #10B981',
                display: 'inline-block',
                flexShrink: 0
              }} />
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#145A2F', margin: 0 }}>
                  Menunggu Scan Mesin Kiosk
                </p>
                <span style={{ fontSize: '11px', color: '#2E8B57' }}>
                  Arahkan ke kamera mesin atau klik tombol di bawah
                </span>
              </div>
            </div>

            <p className="qr-instruction">
              Tunjukkan kode ini ke kamera mesin penyetor untuk membuka katup dan mulai proses setor minyak jelantah.
            </p>

            <button
              className="btn btn-primary btn-full btn-lg"
              style={{ marginBottom: '12px' }}
              onClick={() => navigate('/deposit/process')}
              id="btn-goto-deposit-process"
            >
              <Droplets size={18} />
              Mulai Penyetoran Minyak
            </button>

            <button
              className="btn btn-outline btn-full"
              onClick={handleRegenerate}
              disabled={loading}
              id="btn-regenerate-qr"
            >
              <RefreshCw size={18} />
              Buat QR Baru
            </button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

