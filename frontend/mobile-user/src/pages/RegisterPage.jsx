import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, loginUser } from '../api/api';
import { Mail, Lock, Eye, EyeOff, User, Droplets, AtSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ username: '', nama: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!formData.username || formData.username.length < 3) errs.username = 'Username minimal 3 karakter';
    if (!formData.nama || formData.nama.length < 2) errs.nama = 'Nama minimal 2 karakter';
    if (!formData.email) errs.email = 'Email wajib diisi';
    if (!formData.password || formData.password.length < 6) errs.password = 'Password minimal 6 karakter';
    if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Password tidak cocok';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      // 1. Register User
      await registerUser(formData.username, formData.nama, formData.email, formData.password);
      
      // 2. Auto Login
      const { access_token } = await loginUser(formData.email, formData.password);
      login(access_token);
      
      toast.success('Registrasi berhasil! 🎉');
      // 3. Redirect ke setup usaha
      navigate('/setup-usaha', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Registrasi gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" id="register-page">
      <div className="auth-header">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <Droplets size={28} />
          </div>
          <h1 className="auth-brand">JelantahKu</h1>
        </div>
        <p className="auth-welcome">Buat Akun Baru</p>
        <p className="auth-subtitle">Daftar untuk mulai menyetorkan minyak jelantah</p>
      </div>

      <div className="auth-form-container animate-fade-in-up">
        <form onSubmit={handleSubmit} className="auth-form">
          
          <div className="input-group">
            <label className="input-label" htmlFor="username">Username</label>
            <div className="input-with-icon">
              <AtSign size={18} className="input-icon" />
              <input
                id="username"
                type="text"
                className={`input-field input-with-icon-field ${errors.username ? 'error' : ''}`}
                placeholder="Pilih username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            {errors.username && <span className="input-error">{errors.username}</span>}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="nama">Nama Lengkap</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input
                id="nama"
                type="text"
                className={`input-field input-with-icon-field ${errors.nama ? 'error' : ''}`}
                placeholder="Masukkan nama lengkap"
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
              />
            </div>
            {errors.nama && <span className="input-error">{errors.nama}</span>}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="reg-email">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                id="reg-email"
                type="email"
                className={`input-field input-with-icon-field ${errors.email ? 'error' : ''}`}
                placeholder="email@contoh.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            {errors.email && <span className="input-error">{errors.email}</span>}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="reg-password">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className={`input-field input-with-icon-field ${errors.password ? 'error' : ''}`}
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                className="input-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="input-error">{errors.password}</span>}
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="confirm-password">Konfirmasi Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                className={`input-field input-with-icon-field ${errors.confirmPassword ? 'error' : ''}`}
                placeholder="Ulangi password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>
            {errors.confirmPassword && <span className="input-error">{errors.confirmPassword}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            id="btn-register"
          >
            {loading ? (
              <span className="btn-loading">
                <span className="spinner-sm" />
                Memproses...
              </span>
            ) : 'Daftar & Lanjutkan'}
          </button>
        </form>

        <p className="auth-switch">
          Sudah punya akun? <Link to="/login" className="auth-switch-link">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
