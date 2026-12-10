import { useState, useEffect, useRef, useCallback } from 'react';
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
} from 'lucide-react';
import toast from 'react-hot-toast';
import './DepositProcessPage.css';

// Dibaca langsung dari env agar Vite bisa membuang kode mode yang tidak dipakai
// saat build (tree-shaking). Mode dipilih lewat .env.simulation / .env.production.
const IS_SIMULATION = import.meta.env.VITE_APP_MODE === 'simulation';

export default function DepositProcessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refreshUser } = useAuth();

  // Mode simulasi memakai berat awal demo. Mode produksi selalu mulai dari 0
  // dan hanya menampilkan berat yang benar-benar dikirim sensor.
  const initialWeight = IS_SIMULATION
    ? (location.state?.initialWeight || 1200)
    : 0;
  const [weight, setWeight] = useState(initialWeight);
  const [ratePerKg, setRatePerKg] = useState(6000);
  const [step, setStep] = useState(2); // Step 2: Menuangkan Minyak
  const [isPouring, setIsPouring] = useState(IS_SIMULATION);
  const [submitting, setSubmitting] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hardwareOnline, setHardwareOnline] = useState(false);

  const initialDepositsCount = useRef(null);
  const initialTime = useRef(Date.now());
  const completedRef = useRef(false);

  const navigateToSuccess = useCallback((deposit) => {
    if (completedRef.current) return;
    completedRef.current = true;
    setStep(4);
    toast.success(
      IS_SIMULATION
        ? 'Simulasi penyetoran berhasil diselesaikan!'
        : 'Mesin berhasil mendeteksi dan menyelesaikan setoran!'
    );
    refreshUser().catch(() => {});
    setTimeout(() => {
      navigate('/deposit/success', {
        state: {
          deposit,
          ratePerKg,
          isNew: true,
        },
        replace: true,
      });
    }, 600);
  }, [navigate, ratePerKg, refreshUser]);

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

  // Polling timbangan hardware ESP32 dari Backend MQTT.
  // Di mode simulasi, status online tetap ditampilkan tetapi berat TIDAK ditimpa
  // supaya alur demo tetap bisa dijalankan tanpa alat.
  useEffect(() => {
    let active = true;
    async function fetchHardwareScale() {
      try {
        const data = await getLiveScale('esp32s3-01');
        if (!active || !data) return;

        setHardwareOnline(Boolean(data.is_online));

        if (!IS_SIMULATION && data.is_online) {
          const sensorWeight = Number(data.weight) || 0;
          setWeight(sensorWeight);
        }
      } catch {
        if (active) setHardwareOnline(false);
      }
    }

    const scaleInterval = setInterval(
      fetchHardwareScale,
      IS_SIMULATION ? 3000 : 1000
    );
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


  // Simulasi pouring bertahap hanya untuk APK simulasi.
  useEffect(() => {
    if (!IS_SIMULATION || !isPouring) return;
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

  // Di mode produksi, naikkan tahapan mengikuti berat sensor.
  // Tahap "stabil" baru aktif jika berat tidak berubah selama 2,5 detik.
  useEffect(() => {
    if (IS_SIMULATION || weight <= 0) return;
    const stableTimer = setTimeout(() => {
      setStep((prev) => Math.max(prev, 3));
    }, 2500);
    return () => clearTimeout(stableTimer);
  }, [weight]);

  // Polling backend untuk mendeteksi setoran yang dibuat oleh mesin IoT.
  // Pada mode produksi inilah satu-satunya cara aplikasi menyelesaikan proses:
  // HP tidak pernah mengirim berat sendiri ke backend.
  useEffect(() => {
    let isMounted = true;

    async function checkBackendDeposit() {
      try {
        const deposits = await getMyDeposits();
        if (!isMounted || !Array.isArray(deposits) || deposits.length === 0) {
          return;
        }

        const latest = deposits[0];
        const recordTime = new Date(latest.created_at).getTime();
        const isRecent =
          Number.isFinite(recordTime) &&
          recordTime >= initialTime.current - 10000;

        if (initialDepositsCount.current === null) {
          initialDepositsCount.current = deposits.length;

          // QR sudah dipindai dan mesin menyelesaikan setoran sebelum halaman ini
          // sempat membuka polling pertama.
          if (!IS_SIMULATION && isRecent) {
            navigateToSuccess(latest);
          }
          return;
        }

        if (deposits.length > initialDepositsCount.current && isRecent) {
          navigateToSuccess(latest);
        }
      } catch {
        // Abaikan gangguan jaringan sesaat; polling akan mencoba lagi.
      }
    }

    const pollInterval = setInterval(
      checkBackendDeposit,
      IS_SIMULATION ? 3000 : 2000
    );
    checkBackendDeposit();

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
    };
  }, [navigateToSuccess]);

  // Format durasi
  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const weightKg = (weight / 1000).toFixed(2);
  const estimatedReward = Math.round((weight / 1000) * ratePerKg);
  const fillPercentage = Math.min(Math.round((weight / 5000) * 100), 100);

  // Selesaikan penyetoran (khusus mode simulasi).
  // Mode produksi tidak boleh mengirim berat dari HP; mesin kiosk yang mencatat setoran.
  const handleFinishDeposit = async () => {
    if (!IS_SIMULATION) {
      toast('Mode produksi: setoran diselesaikan otomatis oleh mesin kiosk.');
      return;
    }

    if (weight <= 0) {
      toast.error('Berat minyak belum terdeteksi');
      return;
    }

    setSubmitting(true);

    try {
      let depositResult = null;

      // Simulasi tetap mencoba mencatat ke backend agar alur saldo & riwayat
      // bisa diuji end-to-end. Jika backend tidak tersedia, gunakan data lokal.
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
          // Backend offline: lanjutkan dengan struk simulasi lokal.
        }
      }

      if (!depositResult) {
        depositResult = {
          id: 'SIM-' + Date.now().toString().slice(-6),
          id_storan_minyak: 'SIM-' + Date.now().toString().slice(-6),
          weight: weight,
          reward_amount: estimatedReward,
          created_at: new Date().toISOString(),
        };
      }

      navigateToSuccess(depositResult);
    } catch (err) {
      toast.error(err.message || 'Gagal menyelesaikan simulasi setoran');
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
          <span
            className="kiosk-status-dot"
            style={{
              background: IS_SIMULATION
                ? '#FBBF24'
                : hardwareOnline
                  ? '#10B981'
                  : '#F59E0B',
            }}
          />
          <span>
            {IS_SIMULATION
              ? 'Mode Simulasi'
              : hardwareOnline
                ? 'ESP32 Sensor Online'
                : 'Menunggu Alat'}
          </span>
        </div>


        <div style={{ width: 36 }} />
      </div>

      {/* Hero Banner */}
      <div className="process-hero">
        <h1 className="process-hero-title">
          {IS_SIMULATION ? 'Simulasi Penyetoran Minyak' : 'Sedang Menyetor Minyak'}
        </h1>
        <p className="process-hero-desc">
          {IS_SIMULATION
            ? 'Mode demo: berat minyak disimulasikan dan dapat diselesaikan manual.'
            : 'Sensor corong aktif. Tuangkan minyak jelantah Anda secara perlahan.'}
        </p>
      </div>

      {/* Main Content Area */}
      <div className="page-content">
        {IS_SIMULATION ? (
          <div className="mode-banner mode-banner-sim animate-fade-in-up">
            <Sparkles size={16} />
            <span>
              <strong>MODE SIMULASI</strong> — gunakan kontrol demo di bawah. Hasil
              setoran dapat tercatat ke backend untuk pengujian.
            </span>
          </div>
        ) : (
          !hardwareOnline && (
            <div className="mode-banner mode-banner-wait animate-fade-in-up">
              <AlertTriangle size={16} />
              <span>
                Menunggu koneksi sensor/MQTT. Pastikan Raspberry Pi, broker, dan
                jaringan kiosk aktif.
              </span>
            </div>
          )
        )}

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
              {IS_SIMULATION ? (
                isPouring ? (
                  <>
                    <Loader2 size={12} className="spinning" />
                    Mengisi...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={12} />
                    Stabil
                  </>
                )
              ) : hardwareOnline ? (
                weight > 0 ? (
                  <>
                    <Loader2 size={12} className="spinning" />
                    Menimbang...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={12} />
                    Siap
                  </>
                )
              ) : (
                <>
                  <AlertTriangle size={12} />
                  Offline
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
                  {IS_SIMULATION
                    ? (isPouring ? 'Minyak sedang mengalir ke dalam corong filter' : 'Proses penuangan selesai')
                    : !hardwareOnline
                      ? 'Menunggu data sensor dari mesin kiosk'
                      : weight > 0
                        ? 'Minyak terdeteksi, sensor sedang menimbang'
                        : 'Corong siap, silakan tuangkan minyak'}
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
              {IS_SIMULATION
                ? 'Ini mode demo. Berat minyak disimulasikan, jadi tidak perlu alat fisik.'
                : 'Pastikan tidak menuangkan air atau kotoran padat ke corong. Setoran akan dicatat otomatis oleh mesin kiosk setelah berat stabil.'}
            </p>
          </div>
        </div>

        {/* Interactive Simulation Controls (hanya APK simulasi) */}
        {IS_SIMULATION && (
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
        )}

        {/* Action Controls */}
        <div className="process-actions animate-fade-in-up delay-4">
          {IS_SIMULATION ? (
            <button
              className="btn-finish-deposit"
              onClick={handleFinishDeposit}
              disabled={submitting}
              id="btn-finish-deposit"
            >
              {submitting ? (
                <>
                  <Loader2 size={20} className="spinning" />
                  Menyimpan Simulasi...
                </>
              ) : (
                <>
                  <CheckCircle2 size={20} />
                  Selesaikan Simulasi Setoran
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          ) : (
            <div className="waiting-machine-card">
              {hardwareOnline ? (
                <Loader2 size={20} className="spinning" />
              ) : (
                <AlertTriangle size={20} />
              )}
              <div>
                <strong>
                  {hardwareOnline
                    ? 'Menunggu penyelesaian dari mesin kiosk...'
                    : 'Alat belum terhubung'}
                </strong>
                <span>
                  {hardwareOnline
                    ? 'Jangan tutup aplikasi. Saldo akan masuk otomatis setelah mesin menyimpan setoran.'
                    : 'Periksa Raspberry Pi, broker MQTT, dan jaringan. Halaman ini akan memperbarui status otomatis.'}
                </span>
              </div>
            </div>
          )}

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
