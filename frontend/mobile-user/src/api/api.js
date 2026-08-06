/* ═══════════════════════════════════════════════════════════════════════════════
   API Service Layer
   Centralized API calls with JWT token handling
   ═══════════════════════════════════════════════════════════════════════════════ */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Helper: membuat headers dengan JWT token
 */
function getHeaders(includeAuth = false) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (includeAuth) {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
}

/**
 * Helper: handle response & error
 */
async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    // Token expired / invalid → auto-logout & redirect ke login
    if (response.status === 401) {
      localStorage.removeItem('token');
      const error = new Error('Sesi telah berakhir, silakan login kembali');
      error.status = 401;
      // Redirect ke login jika belum di halaman login
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
      throw error;
    }

    const error = new Error(errorData.detail || 'Terjadi kesalahan');
    error.status = response.status;
    throw error;
  }
  return response.json();
}

/* ─── Auth Endpoints ─────────────────────────────────────────────────────────── */

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
}

export async function registerUser(username, nama, email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ 
      username, 
      email, 
      password, 
      nm_pelanggan: nama 
    }),
  });
  return handleResponse(response);
}

export async function getProfile() {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: getHeaders(true),
  });
  return handleResponse(response);
}

/* ─── Pelanggan & QR Endpoints ───────────────────────────────────────────────── */

export async function getQRData() {
  const response = await fetch(`${API_BASE_URL}/pelanggan/qr`, {
    method: 'GET',
    headers: getHeaders(true),
  });
  return handleResponse(response);
}

export async function generateQRToken() {
  const response = await fetch(`${API_BASE_URL}/qr/generate`, {
    method: 'GET',
    headers: getHeaders(true),
  });
  return handleResponse(response);
}

/* ─── Usaha Endpoints ────────────────────────────────────────────────────────── */

export async function createUsaha(nm_usaha, alamat_usaha) {
  const response = await fetch(`${API_BASE_URL}/usaha/`, {
    method: 'POST',
    headers: getHeaders(true),
    body: JSON.stringify({ nm_usaha, alamat_usaha }),
  });
  return handleResponse(response);
}

/* ─── Simpanan & Setoran Endpoints ───────────────────────────────────────────── */

export async function getMySimpanan() {
  const response = await fetch(`${API_BASE_URL}/simpanan/my`, {
    method: 'GET',
    headers: getHeaders(true),
  });
  return handleResponse(response);
}

export async function getMyDeposits() { // renamed mapping to new endpoint
  const response = await fetch(`${API_BASE_URL}/sotran-minyak/my`, {
    method: 'GET',
    headers: getHeaders(true),
  });
  return handleResponse(response);
}

/* ─── Tarik Dana Endpoints ───────────────────────────────────────────────────── */

export async function requestWithdrawal(nominal, qris_data) {
  // Sementara kita pakai endpoint yang ada di backend baru
  const response = await fetch(`${API_BASE_URL}/tarik-dana/request`, {
    method: 'POST',
    headers: getHeaders(true),
    body: JSON.stringify({ 
      nominal_tarik_dana: parseFloat(nominal) 
    }),
  });
  return handleResponse(response);
}
