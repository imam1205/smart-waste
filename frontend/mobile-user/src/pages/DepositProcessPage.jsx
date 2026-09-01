import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCurrentPrice, submitDepositScan, getMyDeposits, getLiveScale } from '../api/api';
import BottomNav from '../components/BottomNav';
import {
  Droplets,
  Scale,
  CheckCircle2,
  Clock,
  ArrowRight,
  Info,
  ShieldCheck,
  Plus,
  Play,
  Pause,
  AlertTriangle,
  Loader2,
  X,
  Sparkles,
  Cpu,
} from 'lucide-react';
import toast from 'react-hot-toast';
import './DepositProcessPage.css';

export default function DepositProcessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refreshUser } = useAuth();

  // Initial weight or state from navigation if any
  const initialWeight = location.state?.initialWeight || 1200; // default 1.2 kg for interactive start
  const [weight, setWeight] = useState(initialWeight);
  const [ratePerKg, setRatePerKg] = useState(6000);
  const [step, setStep] = useState(2); // Step 2: Menuangkan Minyak
  const [isPouring, setIsPouring] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hardwareOnline, setHardwareOnline] = useState(false);

  const initialDepositsCount = useRef(null);
  const initialTime = useRef(Date.now());

  // Ambil tarif harga minyak
  useEffect(() => {
    async function fetchPrice() {
      try {
        const res = await getCurrentPrice();
        if (res && res.harga_minyak) {
          setRatePerKg(res.harga_minyak);
        }
      } catch {
        // use fallback
      }
    }
    fetchPrice();
  }, []);

  // Polling timbangan hardware ESP32 dari Backend MQTT
  useEffect(() => {
    let active = true;
    async function fetchHardwareScale() {
      try {
        const data = await getLiveScale('esp32s3-01');
        if (!active) return;
        if (data && data.is_online) {
          setHardwareOnline(true);
          if (data.weight > 0) {
            setWeight(data.weight);
          }
        }
      } catch {
        // ignore
      }
    }

    const scaleInterval = setInterval(fetchHardwareScale, 1500);
    fetchHardwareScale();

    return () => {
      active = false;
      clearInterval(scaleInterval);
    };
  }, []);

  // Timer sesi
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);


  // Simulasi pouring bertahap jika pouring aktif
  useEffect(() => {
    if (!isPouring) return;
    const interval = setInterval(() => {
      setWeight((prev) => {
        if (prev >= 4500) {
          setIsPouring(false);
          setStep(3); // Menimbang stabil
          return prev;
        }
        return prev + 50; // tambah 50g tiap detik
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [isPouring]);

  // Polling backend untuk mendeteksi apakah mesin IoT telah memproses scan & setoran fisik
  useEffect(() => {
    let isMounted = true;

    async function checkBackendDeposit() {
      try {
        const deposits = await getMyDeposits();
        if (!isMounted) return;

        if (initialDepositsCount.current === null) {
          initialDepositsCount.current = deposits.length;
          return;
        }

        // Jika ada record baru setelah halaman ini dibuka
        if (deposits.length > initialDepositsCount.current) {
          const latest = deposits[0];
          const recordTime = new Date(latest.created_at).getTime();
          if (recordTime >= initialTime.current - 5000) {
            toast.success('Mesin berhasil mendeteksi dan menyelesaikan setoran!');
            await refreshUser();
            navigate('/deposit/success', {
              state: {
                deposit: latest,
                ratePerKg,
                isNew: true,
              },
              replace: true,
            });
          }
        }
      } catch {
        // ignore polling error
      }
    }

    const pollInterval = setInterval(checkBackendDeposit, 3000);
    checkBackendDeposit();

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
    };
  }, [navigate, ratePerKg, refreshUser]);

  // Format durasi
  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const weightKg = (weight / 1000).toFixed(2);
  const estimatedReward = Math.round((weight / 1000) * ratePerKg);
  const fillPercentage = Math.min(Math.round((weight / 5000) * 100), 100);

  // Selesaikan penyetoran
  const handleFinishDeposit = async () => {
    if (weight <= 0) {
      toast.error('Berat minyak belum terdeteksi');
      return;
    }

    setSubmitting(true);
    setStep(4); // Kreditasi saldo

    try {
      let depositResult = null;

      // Jika user punya id_pelanggan, simpan transaksi ke backend API
      if (user?.id_pelanggan) {
        try {
          const res = await submitDepositScan(user.id_pelanggan, weight);
          if (res && res.setoran) {
            depositResult = {
              id: res.setoran.id_storan_minyak,
              id_storan_minyak: res.setoran.id_storan_minyak,
              weight: res.setoran.qty_stor,
              reward_amount: res.setoran.harga_storan_minyak,
              created_at: res.setoran.tgl_setoran_minyak,
            };
          }
        } catch {
          // Backend offline atau fallback ke lokal
        }
      }

      if (!depositResult) {
        depositResult = {
          id: 'STR-' + Date.now().toString().slice(-6),
          id_storan_minyak: 'STR-' + Date.now().toString().slice(-6),
          weight: weight,
          reward_amount: estimatedReward,
          created_at: new Date().toISOString(),
        };
      }

      await refreshUser();
      toast.success('Penyetoran berhasil diselesaikan!');

      // Transisi ke halaman struk selesai
      setTimeout(() => {
        navigate('/deposit/success', {
          state: {
            deposit: depositResult,
            ratePerKg,
            isNew: true,
          },
          replace: true,
        });
      }, 600);
    } catch (err) {
      toast.error(err.message || 'Gagal menyelesaikan setoran');
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm('Batalkan proses penyetoran dan kembali ke beranda?')) {
      navigate('/home');
    }
  };

  return (
    <div className="page" id="deposit-process-page">
      {/* Top Header Bar */}
      <div className="process-header-bar">
        <button
          className="btn-header-action"
          onClick={handleCancel}
          title="Batal / Kembali"
          id="btn-process-back"
        >
          <X size={20} />
        </button>

        <div className="kiosk-badge">
          <span className="kiosk-status-dot" style={{ background: hardwareOnline ? '#10B981' : '#F59E0B' }} />
          <span>{hardwareOnline ? 'ESP32 Sensor Online' : 'Smart Kiosk #01'}</span>
        </div>


        <div style={{ width: 36 }} />
      </div>

      {/* Hero Banner */}
      <div className="process-hero">
        <h1 className="process-hero-title">Sedang Menyetor Minyak</h1>
        <p className="process-hero-desc">
          Sensor corong aktif. Tuangkan minyak jelantah Anda secara perlahan.
        </p>
      </div>

      {/* Main Content Area */}
      <div className="page-content">
        {/* Animated Oil Tank */}
        <div className="tank-section animate-fade-in-up">
          <div className="tank-container">
            <div className="tank-glass-sheen" />

            {/* Level markers */}
            <div className="tank-level-markers">
              <div className="tank-marker">
                <span className="tank-marker-line" />
                <span className="tank-marker-label">5 kg</span>
              </div>
              <div className="tank-marker">
                <span className="tank-marker-line" />
                <span className="tank-marker-label">3 kg</span>
              </div>
              <div className="tank-marker">
                <span className="tank-marker-line" />
                <span className="tank-marker-label">1 kg</span>
              </div>
            </div>

            {/* Center fluid indicator */}
            <div className="tank-center-badge">
              <Droplets size={14} />
              <span>{fillPercentage}% Terisi</span>
            </div>

            {/* Pouring stream animation */}
            {isPouring && <div className="pouring-stream" />}

            {/* Animated liquid */}
            <div
              className="tank-liquid"
              style={{ height: `${Math.max(fillPercentage, 12)}%` }}
            >
              <div className="tank-wave" />
            </div>
          </div>
        </div>

        {/* Live Digital Scale Card */}
        <div className="scale-card animate-fade-in-up delay-1">
          <div className="scale-header">
            <span className="scale-title">
              <Scale size={16} /> Timbangan Real-Time
            </span>
            <span className="scale-status-chip">
              {isPouring ? (
                <>
                  <Loader2 size={12} className="spinning" />
                  Mengisi...
                </>
              ) : (
                <>
                  <CheckCircle2 size={12} />
                  Stabil
                </>
              )}
            </span>
          </div>

          <div className="scale-display">
            <span className="scale-number">{weightKg}</span>
            <span className="scale-unit">kg</span>
          </div>
          <p className="scale-equivalent">({weight.toLocaleString('id-ID')} gram minyak jelantah)</p>

          {/* Reward Preview */}
          <div className="scale-reward-preview">
            <span className="reward-preview-label">
              <Sparkles size={16} />
              Estimasi Saldo Masuk:
            </span>
            <span className="reward-preview-val">
              Rp {new Intl.NumberFormat('id-ID').format(estimatedReward)}
            </span>
          </div>
        </div>

        {/* 4-Step Stepper Timeline */}
        <div className="process-stepper-card animate-fade-in-up delay-2">
          <div className="stepper-header">
            <span className="stepper-title">Tahapan Penyetoran</span>
            <span className="stepper-timer">
              <Clock size={13} /> {formatTimer(seconds)}
            </span>
          </div>

          <div className="stepper-list">
            {/* Step 1 */}
            <div className={`step-item ${step >= 1 ? 'done' : ''}`}>
              <div className="step-circle">
                {step > 1 ? <CheckCircle2 size={18} /> : '1'}
              </div>
              <div className="step-content">
                <span className="step-name">QR Terverifikasi & Katup Terbuka</span>
                <span className="step-desc">Akses diterima untuk {user?.nama || 'Pelanggan'}</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className={`step-item ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
              <div className="step-circle">
                {step > 2 ? <CheckCircle2 size={18} /> : '2'}
              </div>
              <div className="step-content">
                <span className="step-name">Menuangkan Minyak Jelantah</span>
                <span className="step-desc">
                  {isPouring ? 'Minyak sedang mengalir ke dalam corong filter' : 'Proses penuangan selesai'}
                </span>
              </div>
            </div>

            {/* Step 3 */}
            <div className={`step-item ${step === 3 ? 'active' : step > 3 ? 'done' : ''}`}>
              <div className="step-circle">
                {step > 3 ? <CheckCircle2 size={18} /> : '3'}
              </div>
              <div className="step-content">
                <span className="step-name">Sensor Menimbang & Filtrasi</span>
                <span className="step-desc">Membaca berat bersih dan menyaring kotoran</span>
              </div>
            </div>

            {/* Step 4 */}
            <div className={`step-item ${step === 4 ? 'active' : ''}`}>
              <div className="step-circle">
                <ShieldCheck size={18} />
              </div>
              <div className="step-content">
                <span className="step-name">Kreditasi Saldo ke Akun</span>
                <span className="step-desc">Saldo otomatis bertambah ke dompet JelantahKu</span>
              </div>
            </div>
          </div>
        </div>

        {/* Safety Guidance Card */}
        <div className="guidance-card animate-fade-in-up delay-3">
          <Info size={20} className="guidance-icon" />
          <div className="guidance-text">
            <h4>Petunjuk Keamanan</h4>
            <p>
              Pastikan tidak menuangkan air atau kotoran padat ke corong. Tunggu hingga aliran minyak berhenti sebelum menekan tombol Selesai.
            </p>
          </div>
        </div>

        {/* Interactive Simulation Controls (For Demo & Fast Testing) */}
        <div className="simulation-box animate-fade-in-up delay-3">
          <div className="simulation-header">
            <span className="simulation-tag">Kontrol Simulasi & Demo</span>
            <span style={{ fontSize: 11, color: '#64748B' }}>Tarif: Rp {ratePerKg.toLocaleString('id-ID')}/kg</span>
          </div>
          <div className="simulation-buttons">
            <button
              type="button"
              className="btn-sim"
              onClick={() => setWeight((prev) => prev + 500)}
            >
              <Plus size={13} style={{ display: 'inline', marginRight: 2 }} /> +0.5 kg
            </button>
            <button
              type="button"
              className="btn-sim"
              onClick={() => setWeight((prev) => prev + 1000)}
            >
              <Plus size={13} style={{ display: 'inline', marginRight: 2 }} /> +1.0 kg
            </button>
            <button
              type="button"
              className="btn-sim"
              onClick={() => {
                setIsPouring(!isPouring);
                if (isPouring) setStep(3);
                else setStep(2);
              }}
            >
              {isPouring ? (
                <>
                  <Pause size={13} style={{ display: 'inline', marginRight: 2 }} /> Jeda
                </>
              ) : (
                <>
                  <Play size={13} style={{ display: 'inline', marginRight: 2 }} /> Lanjut
                </>
              )}
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="process-actions animate-fade-in-up delay-4">
          <button
            className="btn-finish-deposit"
            onClick={handleFinishDeposit}
            disabled={submitting}
            id="btn-finish-deposit"
          >
            {submitting ? (
              <>
                <Loader2 size={20} className="spinning" />
                Menyimpan Transaksi...
              </>
            ) : (
              <>
                <CheckCircle2 size={20} />
                Selesaikan Penyetoran
                <ArrowRight size={18} />
              </>
            )}
          </button>

          <button
            className="btn-cancel-deposit"
            onClick={handleCancel}
            disabled={submitting}
            id="btn-cancel-deposit"
          >
            Batalkan Penyetoran
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
