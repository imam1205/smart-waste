/**
 * Konfigurasi mode aplikasi.
 *
 * Nilai VITE_APP_MODE diisi saat build:
 * - "simulation" : APK demo, timbangan & penyetoran disimulasikan.
 * - "production" : APK implementasi, mengikuti data sensor/MQTT dan hasil dari mesin kiosk.
 */
export const APP_MODE =
  import.meta.env.VITE_APP_MODE === 'simulation' ? 'simulation' : 'production';

export const IS_SIMULATION = APP_MODE === 'simulation';

export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';

export const APP_MODE_LABEL = IS_SIMULATION ? 'Simulasi' : 'Produksi';

/** Endpoint API aktif, berguna untuk ditampilkan di layar bantuan/log. */
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
