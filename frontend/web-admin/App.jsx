import { useState, useEffect, useCallback } from "react";

const API_BASE = "";

// ── API helpers ──────────────────────────────────────────────────────────────
const api = {
  async login(username, password) {
    const form = new FormData();
    form.append("username", username);
    form.append("password", password);
    const res = await fetch(`${API_BASE}/admin/auth/login`, { method: "POST", body: form });
    if (!res.ok) throw new Error((await res.json()).detail || "Login gagal");
    return res.json();
  },
  async getDevice(token) {
    const res = await fetch(`${API_BASE}/admin/device/status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Gagal ambil data perangkat");
    return res.json();
  },
  async resetContainer(token) {
    const res = await fetch(`${API_BASE}/admin/device/reset-container`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Gagal reset penampung");
    return res.json();
  },
  async updateSettings(token, data) {
    const res = await fetch(`${API_BASE}/admin/device/settings`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Gagal simpan pengaturan");
    return res.json();
  },
  async getDeposits(token, { page = 1, limit = 50, dateFrom, dateTo } = {}) {
    const params = new URLSearchParams({ page, limit });
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    const res = await fetch(`${API_BASE}/admin/deposits/?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Gagal ambil data deposit");
    return res.json();
  },
  async getDepositStats(token) {
    const res = await fetch(`${API_BASE}/admin/deposits/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Gagal ambil statistik deposit");
    return res.json();
  },
};

// ── Konstanta warna status ───────────────────────────────────────────────────
function getStatusColor(pct, status) {
  if (status === "penuh" || pct >= 100) return { bar: "#ef4444", text: "#ef4444", bg: "#fef2f2", border: "#fecaca" };
  if (pct >= 80) return { bar: "#f97316", text: "#ea580c", bg: "#fff7ed", border: "#fed7aa" };
  if (pct >= 50) return { bar: "#eab308", text: "#ca8a04", bg: "#fefce8", border: "#fef08a" };
  return { bar: "#22c55e", text: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" };
}

function getStatusLabel(status, pct) {
  if (status === "penuh") return "PENUH — Perlu Ganti Jeriken";
  if (pct >= 80) return "Hampir Penuh";
  if (pct >= 50) return "Setengah";
  return "Normal";
}

// ── Komponen: Login ──────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api.login(form.username, form.password);
      onLogin(data.access_token, data.admin);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.loginWrap}>
      <div style={styles.loginCard}>
        <div style={styles.loginLogo}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="12" fill="#166534"/>
            <path d="M12 28c0-4 2-7 8-7s8 3 8 7" stroke="#86efac" strokeWidth="2" strokeLinecap="round"/>
            <path d="M20 21V12" stroke="#86efac" strokeWidth="2" strokeLinecap="round"/>
            <path d="M16 16l4-4 4 4" stroke="#86efac" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="20" cy="10" r="2" fill="#4ade80"/>
          </svg>
        </div>
        <h1 style={styles.loginTitle}>Smart Waste</h1>
        <p style={styles.loginSub}>Panel Admin</p>

        <form onSubmit={handleSubmit} style={styles.loginForm}>
          {error && <div style={styles.errorBox}>{error}</div>}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Username</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Masukkan username"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              required
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Masukkan password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          <button style={{ ...styles.btn, ...styles.btnPrimary, width: "100%", marginTop: 8 }} disabled={loading}>
            {loading ? "Masuk..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Komponen: Gauge visual penampung ────────────────────────────────────────
function FillGauge({ pct, status }) {
  const clr = getStatusColor(pct, status);
  const safePct = Math.min(pct, 100);
  const r = 70;
  const cx = 90, cy = 90;
  const circumference = 2 * Math.PI * r;
  const dashoffset = circumference * (1 - safePct / 100);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg width="180" height="180" viewBox="0 0 180 180">
        {/* Track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e5e7eb" strokeWidth="14"/>
        {/* Fill */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={clr.bar}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.4s ease" }}
        />
        {/* Teks tengah */}
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize="28" fontWeight="700" fill={clr.text}>
          {Math.round(safePct)}%
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="11" fill="#6b7280">
          terisi
        </text>
      </svg>
    </div>
  );
}

// ── Komponen: Banner notifikasi penuh ────────────────────────────────────────
function FullAlert({ device, onReset, resetLoading }) {
  const isFull = device.status === "penuh" || device.fill_percentage >= 100;
  const isNearFull = device.fill_percentage >= 80 && !isFull;

  if (!isFull && !isNearFull) return null;

  return (
    <div style={{
      ...styles.alertBanner,
      background: isFull ? "#fef2f2" : "#fff7ed",
      borderColor: isFull ? "#fca5a5" : "#fdba74",
      borderLeft: `4px solid ${isFull ? "#ef4444" : "#f97316"}`,
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ fontSize: 24, flexShrink: 0 }}>{isFull ? "🚨" : "⚠️"}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, color: isFull ? "#b91c1c" : "#c2410c", fontSize: 15, marginBottom: 4 }}>
            {isFull ? "Penampung Minyak PENUH!" : "Penampung Hampir Penuh!"}
          </div>
          <div style={{ color: isFull ? "#dc2626" : "#ea580c", fontSize: 13, lineHeight: 1.5 }}>
            {isFull
              ? `Berat saat ini ${(device.current_weight / 1000).toFixed(2)} kg dari kapasitas ${(device.capacity / 1000).toFixed(0)} kg. Segera ganti jeriken penampung, lalu tekan tombol "Konfirmasi Penampung Diganti".`
              : `Penampung sudah terisi ${device.fill_percentage}%. Siapkan jeriken pengganti.`}
          </div>
        </div>
        {isFull && (
          <button
            style={{ ...styles.btn, ...styles.btnDanger, flexShrink: 0 }}
            onClick={onReset}
            disabled={resetLoading}
          >
            {resetLoading ? "Memproses..." : "✓ Konfirmasi Penampung Diganti"}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Komponen: Modal konfirmasi reset ────────────────────────────────────────
function ConfirmModal({ onConfirm, onCancel, loading }) {
  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalCard}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🪣</div>
        <h2 style={{ margin: "0 0 8px", fontSize: 18, color: "#111827" }}>Konfirmasi Ganti Jeriken</h2>
        <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 24px", lineHeight: 1.6 }}>
          Pastikan jeriken/penampung minyak yang baru sudah terpasang dengan benar sebelum melanjutkan.
          Data berat akan direset ke 0.
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button style={{ ...styles.btn, ...styles.btnGhost, flex: 1 }} onClick={onCancel} disabled={loading}>
            Batal
          </button>
          <button style={{ ...styles.btn, ...styles.btnPrimary, flex: 1 }} onClick={onConfirm} disabled={loading}>
            {loading ? "Mereset..." : "Ya, Sudah Diganti"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Komponen: Modal pengaturan ───────────────────────────────────────────────
function SettingsModal({ device, token, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: device.name,
    location: device.location || "",
    capacity: (device.capacity / 1000).toString(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setLoading(true);
    setError("");
    try {
      const result = await api.updateSettings(token, {
        name: form.name,
        location: form.location,
        capacity: parseFloat(form.capacity) * 1000,
      });
      onSaved(result.device);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalCard}>
        <h2 style={{ margin: "0 0 20px", fontSize: 18, color: "#111827" }}>⚙️ Pengaturan Perangkat</h2>
        {error && <div style={styles.errorBox}>{error}</div>}
        <div style={styles.inputGroup}>
          <label style={styles.label}>Nama Perangkat</label>
          <input style={styles.input} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Lokasi</label>
          <input style={styles.input} placeholder="Contoh: Gedung A Lt.1" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Kapasitas Maksimal (kg)</label>
          <input style={styles.input} type="number" min="1" step="0.5" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button style={{ ...styles.btn, ...styles.btnGhost, flex: 1 }} onClick={onClose} disabled={loading}>Batal</button>
          <button style={{ ...styles.btn, ...styles.btnPrimary, flex: 1 }} onClick={handleSave} disabled={loading}>
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Komponen: Toast notifikasi sukses ────────────────────────────────────────
function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div style={styles.toast}>
      <span>✅</span> {message}
    </div>
  );
}

// ── Komponen: Halaman Deposit Admin ──────────────────────────────────────────
function DepositsPage({ token }) {
  const [deposits, setDeposits] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const limit = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [depData, statsData] = await Promise.all([
        api.getDeposits(token, { page, limit, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }),
        api.getDepositStats(token),
      ]);
      setDeposits(depData.deposits);
      setTotal(depData.total);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, page, dateFrom, dateTo]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalPages = Math.ceil(total / limit);

  function formatRp(val) {
    return "Rp" + Number(val || 0).toLocaleString("id-ID");
  }
  function formatKg(gram) {
    return (Number(gram || 0) / 1000).toFixed(2) + " kg";
  }
  function handleFilter() {
    setPage(1);
    fetchData();
  }
  function clearFilter() {
    setDateFrom("");
    setDateTo("");
    setPage(1);
  }

  return (
    <div>
      {/* Stats Cards */}
      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
          <div style={ds.statCard}>
            <span style={ds.statLabel}>Total Transaksi</span>
            <span style={ds.statValue}>{stats.total_deposits}</span>
            <span style={ds.statSub}>Bulan ini: {stats.month_deposits}</span>
          </div>
          <div style={ds.statCard}>
            <span style={ds.statLabel}>Total Berat</span>
            <span style={ds.statValue}>{formatKg(stats.total_weight)}</span>
            <span style={ds.statSub}>Bulan ini: {formatKg(stats.month_weight)}</span>
          </div>
          <div style={ds.statCard}>
            <span style={ds.statLabel}>Total Reward Dibagikan</span>
            <span style={{ ...ds.statValue, color: "#166534" }}>{formatRp(stats.total_reward)}</span>
            <span style={ds.statSub}>Bulan ini: {formatRp(stats.month_reward)}</span>
          </div>
          <div style={ds.statCard}>
            <span style={ds.statLabel}>User Aktif</span>
            <span style={ds.statValue}>{stats.total_users}</span>
            <span style={ds.statSub}>user pernah setor</span>
          </div>
        </div>
      )}

      {/* Filter */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div style={styles.inputGroup}>
          <label style={{ ...styles.label, marginBottom: 4 }}>Dari Tanggal</label>
          <input style={{ ...styles.input, width: 160 }} type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
        </div>
        <div style={styles.inputGroup}>
          <label style={{ ...styles.label, marginBottom: 4 }}>Sampai Tanggal</label>
          <input style={{ ...styles.input, width: 160 }} type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>
        <button style={{ ...styles.btn, ...styles.btnPrimary, height: 38 }} onClick={handleFilter}>Filter</button>
        {(dateFrom || dateTo) && (
          <button style={{ ...styles.btn, ...styles.btnGhost, height: 38 }} onClick={clearFilter}>Reset</button>
        )}
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 13, color: "#6b7280", alignSelf: "center" }}>
          {total} transaksi ditemukan
        </span>
      </div>

      {error && <div style={{ ...styles.errorBox, marginBottom: 16 }}>{error}</div>}

      {/* Table */}
      <div style={ds.tableWrap}>
        <table style={ds.table}>
          <thead>
            <tr>
              <th style={ds.th}>ID</th>
              <th style={ds.th}>User</th>
              <th style={ds.th}>Email</th>
              <th style={{ ...ds.th, textAlign: "right" }}>Berat</th>
              <th style={{ ...ds.th, textAlign: "right" }}>Reward</th>
              <th style={ds.th}>Tanggal</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ ...ds.td, textAlign: "center", padding: 40, color: "#9ca3af" }}>Memuat data...</td></tr>
            ) : deposits.length === 0 ? (
              <tr><td colSpan={6} style={{ ...ds.td, textAlign: "center", padding: 40, color: "#9ca3af" }}>Belum ada data deposit</td></tr>
            ) : (
              deposits.map((d, i) => (
                <tr key={d.id} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                  <td style={ds.td}>#{d.id}</td>
                  <td style={{ ...ds.td, fontWeight: 500 }}>{d.user_nama}</td>
                  <td style={{ ...ds.td, color: "#6b7280" }}>{d.user_email}</td>
                  <td style={{ ...ds.td, textAlign: "right", fontWeight: 600 }}>{formatKg(d.weight)}</td>
                  <td style={{ ...ds.td, textAlign: "right", fontWeight: 600, color: "#166534" }}>{formatRp(d.reward_amount)}</td>
                  <td style={{ ...ds.td, color: "#6b7280" }}>
                    {d.created_at ? new Date(d.created_at).toLocaleString("id-ID", {
                      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                    }) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 20 }}>
          <button
            style={{ ...styles.btn, ...styles.btnGhost, padding: "6px 12px" }}
            disabled={page <= 1}
            onClick={() => setPage(p => p - 1)}
          >
            ← Prev
          </button>
          <span style={{ padding: "6px 14px", fontSize: 13, color: "#374151", display: "flex", alignItems: "center" }}>
            Hal {page} / {totalPages}
          </span>
          <button
            style={{ ...styles.btn, ...styles.btnGhost, padding: "6px 12px" }}
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

// ── Styles khusus DepositsPage ───────────────────────────────────────────────
const ds = {
  statCard: { background: "#fff", borderRadius: 12, padding: "20px 22px", border: "1px solid #e5e7eb", display: "flex", flexDirection: "column", gap: 4 },
  statLabel: { fontSize: 12, color: "#6b7280", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.5px" },
  statValue: { fontSize: 24, fontWeight: 700, color: "#111827" },
  statSub: { fontSize: 12, color: "#9ca3af" },
  tableWrap: { background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { textAlign: "left", padding: "12px 16px", background: "#f9fafb", color: "#374151", fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #e5e7eb" },
  td: { padding: "12px 16px", borderBottom: "1px solid #f3f4f6", color: "#111827", fontSize: 13 },
};

// ── Dashboard utama ──────────────────────────────────────────────────────────
function Dashboard({ token, admin, onLogout }) {
  const [activePage, setActivePage] = useState("monitoring");
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resetLoading, setResetLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");
  const [lastRefresh, setLastRefresh] = useState(null);

  const fetchDevice = useCallback(async () => {
    try {
      const data = await api.getDevice(token);
      setDevice(prev => {
        if (prev && prev.status !== "penuh" && data.status === "penuh") {
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("🚨 Penampung Minyak Penuh!", {
              body: "Kapasitas jeriken sudah mencapai batas. Segera ganti jeriken dan tekan Konfirmasi di dashboard.",
            });
          }
        }
        return data;
      });
      setLastRefresh(new Date());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Poll setiap 15 detik
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    
    fetchDevice();
    const interval = setInterval(fetchDevice, 15000);
    return () => clearInterval(interval);
  }, [fetchDevice]);

  async function handleReset() {
    setResetLoading(true);
    try {
      const result = await api.resetContainer(token);
      setDevice(result.device);
      setShowConfirm(false);
      setToast("Penampung berhasil direset! Status kembali normal.");
    } catch (err) {
      setError(err.message);
    } finally {
      setResetLoading(false);
    }
  }

  if (loading) {
    return (
      <div style={styles.centered}>
        <div style={styles.spinner}/>
        <p style={{ color: "#6b7280", marginTop: 16 }}>Memuat data perangkat...</p>
      </div>
    );
  }

  const clr = device ? getStatusColor(device.fill_percentage, device.status) : {};

  return (
    <div style={styles.dashWrap}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={styles.navBrand}>
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#166534"/>
              <path d="M12 28c0-4 2-7 8-7s8 3 8 7" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M20 21V12" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M16 16l4-4 4 4" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={styles.navTitle}>Smart Waste Admin</span>
          </div>
          <div style={{ display: "flex", gap: 2, marginLeft: 8 }}>
            <button
              style={{ ...styles.btn, padding: "7px 16px", fontSize: 13, background: activePage === "monitoring" ? "#166534" : "transparent", color: activePage === "monitoring" ? "#fff" : "#6b7280", borderRadius: 8 }}
              onClick={() => setActivePage("monitoring")}
            >
              📡 Monitoring
            </button>
            <button
              style={{ ...styles.btn, padding: "7px 16px", fontSize: 13, background: activePage === "deposits" ? "#166534" : "transparent", color: activePage === "deposits" ? "#fff" : "#6b7280", borderRadius: 8 }}
              onClick={() => setActivePage("deposits")}
            >
              📊 Deposit
            </button>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {device?.status === "penuh" && (
            <div style={styles.navBadge}>🔴 Penampung Penuh</div>
          )}
          <span style={{ fontSize: 13, color: "#6b7280" }}>👤 {admin.username}</span>
          <button style={{ ...styles.btn, ...styles.btnGhost, padding: "6px 12px", fontSize: 13 }} onClick={onLogout}>
            Keluar
          </button>
        </div>
      </nav>

      {/* Konten */}
      <main style={styles.main}>
        {activePage === "deposits" ? (
          <>
            <div style={styles.pageHeader}>
              <div>
                <h1 style={styles.pageTitle}>Manajemen Deposit</h1>
                <p style={styles.pageSub}>Data setoran minyak jelantah dari semua user</p>
              </div>
            </div>
            <DepositsPage token={token} />
          </>
        ) : (
          <>
        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>Monitoring Perangkat IoT</h1>
            <p style={styles.pageSub}>
              Pembaruan otomatis setiap 15 detik
              {lastRefresh && ` · Terakhir: ${lastRefresh.toLocaleTimeString("id-ID")}`}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...styles.btn, ...styles.btnGhost }} onClick={fetchDevice}>
              🔄 Refresh
            </button>
            <button style={{ ...styles.btn, ...styles.btnGhost }} onClick={() => setShowSettings(true)}>
              ⚙️ Pengaturan
            </button>
          </div>
        </div>

        {error && <div style={{ ...styles.errorBox, marginBottom: 16 }}>{error}</div>}

        {/* Banner notifikasi */}
        {device && (
          <FullAlert
            device={device}
            onReset={() => setShowConfirm(true)}
            resetLoading={resetLoading}
          />
        )}

        {device && (
          <div style={styles.cardGrid}>
            {/* Card gauge utama */}
            <div style={{ ...styles.card, ...styles.cardMain }}>
              <div style={styles.cardHeader}>
                <h2 style={styles.cardTitle}>Status Penampung Minyak</h2>
                <span style={{
                  ...styles.badge,
                  background: clr.bg,
                  color: clr.text,
                  border: `1px solid ${clr.border}`,
                }}>
                  {getStatusLabel(device.status, device.fill_percentage)}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 32, flexWrap: "wrap" }}>
                <FillGauge pct={device.fill_percentage} status={device.status} />
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={styles.metricRow}>
                    <span style={styles.metricLabel}>Berat saat ini</span>
                    <span style={{ ...styles.metricValue, color: clr.text }}>
                      {(device.current_weight / 1000).toFixed(2)} kg
                    </span>
                  </div>
                  <div style={styles.metricRow}>
                    <span style={styles.metricLabel}>Kapasitas maksimal</span>
                    <span style={styles.metricValue}>{(device.capacity / 1000).toFixed(0)} kg</span>
                  </div>
                  <div style={styles.metricRow}>
                    <span style={styles.metricLabel}>Sisa kapasitas</span>
                    <span style={styles.metricValue}>
                      {Math.max(0, (device.capacity - device.current_weight) / 1000).toFixed(2)} kg
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ marginTop: 16 }}>
                    <div style={styles.progressTrack}>
                      <div style={{
                        ...styles.progressFill,
                        width: `${Math.min(device.fill_percentage, 100)}%`,
                        background: clr.bar,
                      }}/>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: "#9ca3af" }}>0 kg</span>
                      <span style={{ fontSize: 11, color: "#9ca3af" }}>{(device.capacity / 1000).toFixed(0)} kg</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tombol reset jika penuh */}
              {device.status === "penuh" && (
                <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid #f3f4f6" }}>
                  <button
                    style={{ ...styles.btn, ...styles.btnPrimary }}
                    onClick={() => setShowConfirm(true)}
                    disabled={resetLoading}
                  >
                    🪣 Konfirmasi Penampung Sudah Diganti
                  </button>
                </div>
              )}
            </div>

            {/* Card info perangkat */}
            <div style={styles.card}>
              <h2 style={styles.cardTitle}>Info Perangkat</h2>
              <div style={styles.infoList}>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Nama</span>
                  <span style={styles.infoVal}>{device.name}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Lokasi</span>
                  <span style={styles.infoVal}>{device.location || "—"}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Status</span>
                  <span style={{
                    ...styles.badge,
                    background: clr.bg,
                    color: clr.text,
                    border: `1px solid ${clr.border}`,
                  }}>
                    {device.status === "normal" ? "Normal" : device.status === "penuh" ? "Penuh" : device.status}
                  </span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Terakhir diperbarui</span>
                  <span style={styles.infoVal}>
                    {device.last_updated
                      ? new Date(device.last_updated).toLocaleString("id-ID")
                      : "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Card panduan */}
            <div style={styles.card}>
              <h2 style={styles.cardTitle}>Panduan Operasional</h2>
              <ol style={{ margin: 0, padding: "0 0 0 18px", color: "#374151", fontSize: 13, lineHeight: 2 }}>
                <li>Pantau indikator pengisian secara berkala</li>
                <li>Ketika <strong>penampung penuh</strong> (100%), notifikasi merah muncul otomatis</li>
                <li>Pergi ke lokasi perangkat dan ganti jeriken</li>
                <li>Tekan <strong>"Konfirmasi Penampung Diganti"</strong> di dashboard ini</li>
                <li>Status otomatis kembali ke <span style={{ color: "#16a34a", fontWeight: 600 }}>Normal</span></li>
              </ol>
              <div style={{ marginTop: 12, padding: "10px 12px", background: "#f0fdf4", borderRadius: 8, fontSize: 12, color: "#166534", lineHeight: 1.6 }}>
                ⚠️ Jangan tekan tombol reset sebelum jeriken benar-benar sudah diganti.
              </div>
            </div>
          </div>
        )}
          </>
        )}
      </main>

      {/* Modal konfirmasi */}
      {showConfirm && (
        <ConfirmModal
          onConfirm={handleReset}
          onCancel={() => setShowConfirm(false)}
          loading={resetLoading}
        />
      )}

      {/* Modal pengaturan */}
      {showSettings && device && (
        <SettingsModal
          device={device}
          token={token}
          onClose={() => setShowSettings(false)}
          onSaved={(updated) => { setDevice(updated); setToast("Pengaturan berhasil disimpan!"); }}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

// ── App root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem("sw_admin_auth");
    return saved ? JSON.parse(saved) : null;
  });

  function handleLogin(token, admin) {
    const data = { token, admin };
    localStorage.setItem("sw_admin_auth", JSON.stringify(data));
    setAuth(data);
  }

  function handleLogout() {
    localStorage.removeItem("sw_admin_auth");
    setAuth(null);
  }

  if (!auth) return <LoginPage onLogin={handleLogin} />;
  return <Dashboard token={auth.token} admin={auth.admin} onLogout={handleLogout} />;
}

// ── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  // Login
  loginWrap: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f9fafb", padding: 16 },
  loginCard: { background: "#fff", borderRadius: 16, padding: "40px 36px", width: "100%", maxWidth: 400, boxShadow: "0 4px 24px rgba(0,0,0,0.08)", textAlign: "center" },
  loginLogo: { display: "flex", justifyContent: "center", marginBottom: 16 },
  loginTitle: { margin: "0 0 4px", fontSize: 24, fontWeight: 700, color: "#111827" },
  loginSub: { margin: "0 0 28px", color: "#6b7280", fontSize: 14 },
  loginForm: { textAlign: "left" },

  // Form
  inputGroup: { marginBottom: 16 },
  label: { display: "block", fontSize: 13, fontWeight: 500, color: "#374151", marginBottom: 6 },
  input: { width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 14, color: "#111827", background: "#fff", outline: "none", boxSizing: "border-box" },
  errorBox: { background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 12 },

  // Buttons
  btn: { padding: "9px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer", border: "none", display: "inline-flex", alignItems: "center", gap: 6, transition: "opacity 0.15s" },
  btnPrimary: { background: "#166534", color: "#fff" },
  btnDanger: { background: "#dc2626", color: "#fff" },
  btnGhost: { background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb" },

  // Dashboard
  dashWrap: { minHeight: "100vh", background: "#f9fafb", fontFamily: "system-ui, -apple-system, sans-serif" },
  navbar: { background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 },
  navBrand: { display: "flex", alignItems: "center", gap: 10 },
  navTitle: { fontSize: 16, fontWeight: 700, color: "#111827" },
  navBadge: { background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 500 },
  main: { maxWidth: 960, margin: "0 auto", padding: "28px 20px" },
  pageHeader: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 },
  pageTitle: { margin: "0 0 4px", fontSize: 22, fontWeight: 700, color: "#111827" },
  pageSub: { margin: 0, fontSize: 13, color: "#9ca3af" },

  // Alert
  alertBanner: { borderRadius: 10, padding: "14px 18px", marginBottom: 20, border: "1px solid" },

  // Cards
  cardGrid: { display: "grid", gridTemplateColumns: "1fr", gap: 16 },
  card: { background: "#fff", borderRadius: 14, padding: "24px", border: "1px solid #e5e7eb" },
  cardMain: { gridColumn: "1 / -1" },
  cardHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 8 },
  cardTitle: { margin: 0, fontSize: 16, fontWeight: 600, color: "#111827" },
  badge: { borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 600 },

  // Metrics
  metricRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f3f4f6" },
  metricLabel: { fontSize: 13, color: "#6b7280" },
  metricValue: { fontSize: 15, fontWeight: 600, color: "#111827" },

  // Progress
  progressTrack: { height: 10, background: "#f3f4f6", borderRadius: 5, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 5, transition: "width 0.8s ease, background 0.4s ease" },

  // Info list
  infoList: { display: "flex", flexDirection: "column", gap: 2 },
  infoRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f9fafb" },
  infoLabel: { fontSize: 13, color: "#6b7280" },
  infoVal: { fontSize: 13, fontWeight: 500, color: "#111827" },

  // Modal
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 16 },
  modalCard: { background: "#fff", borderRadius: 16, padding: "32px 28px", width: "100%", maxWidth: 420, textAlign: "center" },

  // Toast
  toast: { position: "fixed", bottom: 24, right: 24, background: "#111827", color: "#fff", padding: "12px 18px", borderRadius: 10, fontSize: 13, display: "flex", alignItems: "center", gap: 8, zIndex: 300, boxShadow: "0 4px 16px rgba(0,0,0,0.2)" },

  // Loading
  centered: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" },
  spinner: { width: 36, height: 36, border: "3px solid #e5e7eb", borderTop: "3px solid #166534", borderRadius: "50%", animation: "spin 0.8s linear infinite" },
};
