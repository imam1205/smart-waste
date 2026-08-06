import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUsaha } from '../api/api';
import { Store, MapPin, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './SetupUsahaPage.css';

export default function SetupUsahaPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ nm_usaha: '', alamat_usaha: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nm_usaha) {
      toast.error('Nama usaha wajib diisi');
      return;
    }

    setLoading(true);
    try {
      await createUsaha(formData.nm_usaha, formData.alamat_usaha);
      toast.success('Data badan usaha berhasil disimpan!');
      navigate('/home', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan data usaha');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    navigate('/home', { replace: true });
  };

  return (
    <div className="auth-page setup-usaha-page">
      <div className="auth-header">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <Building2 size={28} />
          </div>
          <h1 className="auth-brand">Badan Usaha</h1>
        </div>
        <p className="auth-welcome">Apakah Anda memiliki usaha?</p>
        <p className="auth-subtitle">Tambahkan data badan usaha Anda, atau lewati jika tidak punya.</p>
      </div>

      <div className="auth-form-container animate-fade-in-up">
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label className="input-label" htmlFor="nm_usaha">Nama Usaha</label>
            <div className="input-with-icon">
              <Store size={18} className="input-icon" />
              <input
                id="nm_usaha"
                type="text"
                className="input-field input-with-icon-field"
                placeholder="Contoh: Warung Berkah"
                value={formData.nm_usaha}
                onChange={(e) => setFormData({ ...formData, nm_usaha: e.target.value })}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="alamat_usaha">Alamat Usaha (Opsional)</label>
            <div className="input-with-icon">
              <MapPin size={18} className="input-icon" />
              <input
                id="alamat_usaha"
                type="text"
                className="input-field input-with-icon-field"
                placeholder="Masukkan alamat usaha"
                value={formData.alamat_usaha}
                onChange={(e) => setFormData({ ...formData, alamat_usaha: e.target.value })}
              />
            </div>
          </div>

          <div className="usaha-actions">
            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading || !formData.nm_usaha}
            >
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner-sm" />
                  Menyimpan...
                </span>
              ) : 'Simpan & Lanjutkan'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-full btn-lg"
              onClick={handleSkip}
              disabled={loading}
            >
              Lewati (Tidak Punya Usaha)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
