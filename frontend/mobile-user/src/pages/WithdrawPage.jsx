/**
 * src/pages/WithdrawPage.jsx
 * Halaman tarik saldo ke e-wallet untuk aplikasi mobile user.
 * Taruh di: frontend/mobile-user/src/pages/WithdrawPage.jsx
 */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const EWALLETS = [
  { value: "OVO",       label: "OVO",       color: "#4c2d8e", logo: "💜" },
  { value: "GOPAY",     label: "GoPay",     color: "#00aab5", logo: "💙" },
  { value: "DANA",      label: "DANA",      color: "#118ce9", logo: "💙" },
  { value: "SHOPEEPAY", label: "ShopeePay", color: "#ee4d2d", logo: "🧡" },
  { value: "LINKAJA",   label: "LinkAja",   color: "#e82529", logo: "❤️" },
];

const MIN_WITHDRAW = 10_000;

function formatRp(val) {
  return "Rp" + Number(val).toLocaleString("id-ID");
}

export default function WithdrawPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [balance, setBalance]       = useState(0);
  const [amount, setAmount]         = useState("");
  const [ewallet, setEwallet]       = useState("");
  const [phone, setPhone]           = useState("");
  const [saveInfo, setSaveInfo]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError]           = useState("");
  const [success, setSuccess]       = useState(null);
  const [history, setHistory]       = useState([]);

  // Ambil profil user (saldo + ewallet tersimpan)
  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setBalance(data.balance || 0);
        if (data.phone)        setPhone(data.phone);
        if (data.ewallet_type) setEwallet(data.ewallet_type);
      } catch {
        setError("Gagal memuat profil");
      } finally {
        setLoadingProfile(false);
      }
    }

    async function fetchHistory() {
      try {
        const res = await fetch(`${API_BASE}/withdrawals/history`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setHistory(Array.isArray(data) ? data.slice(0, 5) : []);
      } catch {}
    }

    fetchProfile();
    fetchHistory();
  }, [token]);

  async function handleWithdraw(e) {
    e.preventDefault();
    setError("");

    const nominal = parseFloat(amount);
    if (!nominal || nominal < MIN_WITHDRAW) {
      return setError(`Minimal penarikan ${formatRp(MIN_WITHDRAW)}`);
    }
    if (nominal > balance) {
      return setError("Saldo tidak cukup");
    }
    if (!ewallet) return setError("Pilih e-wallet tujuan");
    if (!phone)   return setError("Masukkan nomor e-wallet");

    setLoading(true);
    try {
      // Simpan info e-wallet ke profil jika dicentang
      if (saveInfo) {
        await fetch(`${API_BASE}/withdrawals/ewallet-info`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone, ewallet_type: ewallet }),
        });
      }

      const res = await fetch(`${API_BASE}/withdrawals/request`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount:       nominal,
          ewallet_type: ewallet,
          phone_number: phone,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Penarikan gagal");

      setSuccess(data);
      setBalance(data.saldo_tersisa);
      setAmount("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function statusBadge(status) {
    const map = {
      completed:  { bg: "#f0fdf4", color: "#15803d", label: "Berhasil" },
      processing: { bg: "#eff6ff", color: "#1d4ed8", label: "Diproses" },
      pending:    { bg: "#fefce8", color: "#854d0e", label: "Menunggu" },
      failed:     { bg: "#fef2f2", color: "#b91c1c", label: "Gagal" },
    };
    const s = map[status] || map.pending;
    return (
      <span style={{
        background: s.bg, color: s.color,
        borderRadius: 12, padding: "2px 10px", fontSize: 11, fontWeight: 600,
      }}>
        {s.label}
      </span>
    );
  }

  if (loadingProfile) {
    return (
      <div style={s.centered}>
        <div style={s.spinner}/>
      </div>
    );
  }

  if (success) {
    return (
      <div style={s.wrap}>
        <div style={s.successCard}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>✅</div>
          <h2 style={{ margin: "0 0 8px", fontSize: 20, color: "#111827" }}>Permintaan Terkirim!</h2>
          <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 6px" }}>
            {formatRp(success.amount)} sedang dikirim ke {success.ewallet_type}
          </p>
          <p style={{ color: "#6b7280", fontSize: 13, margin: "0 0 24px" }}>
            Nomor: {success.phone_number}
          </p>
          <div style={s.balanceChip}>
            Saldo tersisa: <strong>{formatRp(success.saldo_tersisa)}</strong>
          </div>
          <button style={{ ...s.btn, ...s.btnPrimary, marginTop: 24, width: "100%" }}
            onClick={() => setSuccess(null)}>
            Tarik Lagi
          </button>
          <button style={{ ...s.btn, ...s.btnGhost, marginTop: 10, width: "100%" }}
            onClick={() => navigate('/home')}>
            Kembali ke Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.wrap}>
      {/* Header */}
      <div style={s.header}>
        <button style={s.backBtn} onClick={() => navigate('/home')}>← Kembali</button>
        <h1 style={s.title}>Tarik Saldo</h1>
      </div>

      {/* Saldo card */}
      <div style={s.balanceCard}>
        <p style={{ margin: "0 0 4px", fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Saldo tersedia</p>
        <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#fff" }}>{formatRp(balance)}</p>
        <p style={{ margin: "6px 0 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
          Minimal penarikan {formatRp(MIN_WITHDRAW)}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleWithdraw} style={s.form}>
        {error && <div style={s.errorBox}>{error}</div>}

        {/* Nominal */}
        <div style={s.inputGroup}>
          <label style={s.label}>Nominal Penarikan</label>
          <div style={s.inputPrefix}>
            <span style={s.prefix}>Rp</span>
            <input
              style={{ ...s.input, paddingLeft: 40 }}
              type="number"
              placeholder="10000"
              min={MIN_WITHDRAW}
              max={balance}
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />
          </div>
          {/* Quick amount buttons */}
          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {[10000, 25000, 50000, 100000].map(v => (
              <button
                key={v}
                type="button"
                style={s.quickBtn}
                onClick={() => setAmount(String(Math.min(v, balance)))}
              >
                {formatRp(v)}
              </button>
            ))}
            <button type="button" style={s.quickBtn} onClick={() => setAmount(String(balance))}>
              Semua
            </button>
          </div>
        </div>

        {/* Pilih e-wallet */}
        <div style={s.inputGroup}>
          <label style={s.label}>E-Wallet Tujuan</label>
          <div style={s.ewalletGrid}>
            {EWALLETS.map(ew => (
              <button
                key={ew.value}
                type="button"
                style={{
                  ...s.ewalletBtn,
                  borderColor: ewallet === ew.value ? ew.color : "#e5e7eb",
                  background:  ewallet === ew.value ? ew.color + "15" : "#fff",
                  color:       ewallet === ew.value ? ew.color : "#374151",
                }}
                onClick={() => setEwallet(ew.value)}
              >
                <span style={{ fontSize: 18 }}>{ew.logo}</span>
                <span style={{ fontSize: 12, fontWeight: 600 }}>{ew.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Nomor e-wallet */}
        <div style={s.inputGroup}>
          <label style={s.label}>
            Nomor {ewallet ? EWALLETS.find(e => e.value === ewallet)?.label : "E-Wallet"}
          </label>
          <input
            style={s.input}
            type="tel"
            placeholder="08xxxxxxxxxx"
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
        </div>

        {/* Simpan info */}
        <label style={s.checkRow}>
          <input
            type="checkbox"
            checked={saveInfo}
            onChange={e => setSaveInfo(e.target.checked)}
          />
          <span style={{ fontSize: 13, color: "#374151" }}>Simpan info e-wallet untuk penarikan berikutnya</span>
        </label>

        <button
          type="submit"
          style={{ ...s.btn, ...s.btnPrimary, width: "100%", marginTop: 8, padding: "13px" }}
          disabled={loading}
        >
          {loading ? "Memproses..." : `Tarik ${amount ? formatRp(parseFloat(amount) || 0) : "Saldo"}`}
        </button>
      </form>

      {/* Riwayat penarikan */}
      {history.length > 0 && (
        <div style={s.historySection}>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: "#111827" }}>
            Riwayat Penarikan
          </h3>
          {history.map(w => (
            <div key={w.id} style={s.historyItem}>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: 13, fontWeight: 600, color: "#111827" }}>
                  {w.ewallet_type} · {w.phone_number}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>
                  {new Date(w.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: "#111827" }}>
                  -{formatRp(w.amount)}
                </p>
                {statusBadge(w.status)}
              </div>
            </div>
          ))}
        </div>
      )}

      <BottomNav />
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const s = {
  wrap:       { minHeight: "100vh", background: "#f9fafb", paddingBottom: 32 },
  header:     { padding: "16px 20px 0", display: "flex", alignItems: "center", gap: 12 },
  backBtn:    { background: "none", border: "none", fontSize: 14, color: "#166534", cursor: "pointer", padding: 0, fontWeight: 500 },
  title:      { margin: 0, fontSize: 18, fontWeight: 700, color: "#111827" },
  balanceCard:{ margin: "16px 20px", background: "linear-gradient(135deg,#166534,#15803d)", borderRadius: 16, padding: "20px 22px" },
  balanceChip:{ background: "#f0fdf4", color: "#15803d", borderRadius: 10, padding: "10px 16px", fontSize: 14, textAlign: "center" },
  form:       { margin: "0 20px" },
  inputGroup: { marginBottom: 18 },
  label:      { display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 },
  inputPrefix:{ position: "relative" },
  prefix:     { position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: "#6b7280", fontWeight: 500 },
  input:      { width: "100%", padding: "11px 12px", border: "1px solid #d1d5db", borderRadius: 10, fontSize: 14, color: "#111827", background: "#fff", boxSizing: "border-box", outline: "none" },
  ewalletGrid:{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 },
  ewalletBtn: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "12px 8px", border: "2px solid", borderRadius: 10, cursor: "pointer", transition: "all .15s", background: "#fff" },
  quickBtn:   { padding: "5px 10px", background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 12, color: "#374151", cursor: "pointer" },
  checkRow:   { display: "flex", alignItems: "center", gap: 8, marginBottom: 16, cursor: "pointer" },
  btn:        { padding: "10px 16px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", border: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 },
  btnPrimary: { background: "#166534", color: "#fff" },
  btnGhost:   { background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb" },
  errorBox:   { background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 14 },
  historySection: { margin: "24px 20px 0" },
  historyItem:{ background: "#fff", borderRadius: 10, padding: "14px 16px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid #f3f4f6" },
  centered:   { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" },
  spinner:    { width: 32, height: 32, border: "3px solid #e5e7eb", borderTop: "3px solid #166534", borderRadius: "50%", animation: "spin .8s linear infinite" },
  successCard:{ background: "#fff", borderRadius: 16, padding: "40px 28px", margin: "60px 20px", textAlign: "center", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" },
};
