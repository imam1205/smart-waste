import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { generateQRToken, checkQRTokenStatus } from '../api/api';
import { QRCodeSVG } from 'qrcode.react';
import BottomNav from '../components/BottomNav';
import { X, RefreshCw, Timer, Loader2, Droplets, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './QRCodePage.css';

// Dibaca langsung dari env agar Vite bisa membuang kode mode yang tidak dipakai
// saat build (tree-shaking).
const IS_SIMULATION = import.meta.env.VITE_APP_MODE === 'simulation';

/**
 * Decode JWT payload tanpa library (hanya decode, tidak verifikasi)
 * Untuk mengekstrak `jti` dari token yang sudah di-generate.
 */
function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export default function QRCodePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [scanStatus, setScanStatus] = useState('waiting'); // 'waiting' | 'scanned' | 'expired'

  // Ref untuk menyimpan jti agar polling bisa mengaksesnya
  const tokenJtiRef = useRef(null);
  const pollingRef = useRef(null);

  const handleGenerate = async () => {
    setLoading(true);
    setScanStatus('waiting');
    try {
      const data = await generateQRToken();
      setQrData(data);
      setGenerated(true);

      // Ekstrak jti dari JWT token untuk polling status
      if (data?.token) {
        const payload = decodeJwtPayload(data.token);
        if (payload?.jti) {
          tokenJtiRef.current = payload.jti;
        }
      }

      toast.success('QR Code berhasil dibuat!');
    } catch (err) {
      toast.error(err.message || 'Gagal generate QR');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    // Hentikan polling lama
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    tokenJtiRef.current = null;
    setGenerated(false);
    setQrData(null);
    setScanStatus('waiting');
    await handleGenerate();
  };

  // Polling: cek apakah QR token sudah di-scan oleh mesin IoT
  const pollQRStatus = useCallback(async () => {
    const jti = tokenJtiRef.current;
    if (!jti) return;

    try {
      const statusData = await checkQRTokenStatus(jti);

      if (statusData.is_used) {
        // QR berhasil di-scan oleh mesin! Otomatis pindah ke halaman proses deposit
        setScanStatus('scanned');

        // Hentikan polling
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }

        toast.success('QR Code terverifikasi! Memulai proses penyetoran...');

        // Delay sedikit agar user bisa melihat status "terverifikasi" sebelum pindah
        setTimeout(() => {
          navigate('/deposit/process', { replace: true });
        }, 1200);
        return;
      }

      if (statusData.is_expired) {
        setScanStatus('expired');
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }
        toast.error('QR Code sudah kedaluwarsa. Silakan buat QR baru.');
      }
    } catch {
      // Ignore polling errors (e.g. network hiccup)
    }
  }, [navigate]);

  // Start/stop polling saat QR ter-generate
  useEffect(() => {
    if (generated && tokenJtiRef.current && scanStatus === 'waiting') {
      // Poll setiap 2 detik
      pollingRef.current = setInterval(pollQRStatus, 2000);

      // Jalankan langsung pertama kali
      pollQRStatus();
    }

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [generated, scanStatus, pollQRStatus]);

  // Cleanup saat unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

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
                  <span className="qr-user-id">#{user?.id_user ? String(user.id_user).padStart(5, '0') : ''}</span>
                </div>
              </div>
            </div>

            <div className="qr-timer">
              <Timer size={16} />
              <span>Berlaku 15 menit (1x pakai)</span>
            </div>

            {/* Status indikator: menunggu scan / terverifikasi / expired */}
            {scanStatus === 'scanned' ? (
              <div className="qr-waiting-box" style={{
                background: '#D1FAE5',
                border: '1px solid #6EE7B7',
                borderRadius: '12px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
              }}>
                <CheckCircle2 size={20} style={{ color: '#059669', flexShrink: 0 }} />
                <div style={{ textAlign: 'left' }}>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#065F46', margin: 0 }}>
                    QR Code Terverifikasi! ✅
                  </p>
                  <span style={{ fontSize: '11px', color: '#047857' }}>
                    Mengalihkan ke halaman penyetoran...
                  </span>
                </div>
              </div>
            ) : scanStatus === 'expired' ? (
              <div className="qr-waiting-box" style={{
                background: '#FEF3C7',
                border: '1px solid #FDE68A',
                borderRadius: '12px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
              }}>
                <Timer size={20} style={{ color: '#D97706', flexShrink: 0 }} />
                <div style={{ textAlign: 'left' }}>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#92400E', margin: 0 }}>
                    QR Code Kedaluwarsa
                  </p>
                  <span style={{ fontSize: '11px', color: '#B45309' }}>
                    Silakan buat QR Code baru
                  </span>
                </div>
              </div>
            ) : (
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
                  flexShrink: 0,
                  animation: 'pulse 1.5s ease-in-out infinite',
                }} />
                <div style={{ textAlign: 'left' }}>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#145A2F', margin: 0 }}>
                    Menunggu Scan Mesin Kiosk...
                  </p>
                  <span style={{ fontSize: '11px', color: '#2E8B57' }}>
                    Arahkan QR ke kamera mesin. Tampilan akan otomatis berubah setelah di-scan.
                  </span>
                </div>
              </div>
            )}

            <p className="qr-instruction">
              Tunjukkan kode ini ke kamera mesin penyetor untuk membuka katup dan mulai proses setor minyak jelantah.
            </p>

            {IS_SIMULATION ? (
              <button
                className="btn btn-primary btn-full btn-lg"
                style={{ marginBottom: '12px' }}
                onClick={() => navigate('/deposit/process')}
                id="btn-goto-deposit-process"
              >
                <Droplets size={18} />
                Mulai Penyetoran (Simulasi)
              </button>
            ) : (
              <div className="qr-production-hint" style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                color: '#166534',
                borderRadius: '12px',
                padding: '12px 16px',
                fontSize: '11px',
                lineHeight: 1.5,
                textAlign: 'left',
                marginBottom: '12px',
              }}>
                <strong>Mode produksi.</strong> Proses penyetoran dimulai otomatis
                setelah QR dipindai oleh kamera mesin kiosk.
              </div>
            )}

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
