import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import OnboardingPage from './pages/OnboardingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import QRCodePage from './pages/QRCodePage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import DepositPage from './pages/DepositPage';
import DepositProcessPage from './pages/DepositProcessPage';
import DepositSuccessPage from './pages/DepositSuccessPage';
import WithdrawPage from './pages/WithdrawPage';
import SetupUsahaPage from './pages/SetupUsahaPage';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<OnboardingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route path="/setup-usaha" element={
            <ProtectedRoute><SetupUsahaPage /></ProtectedRoute>
          } />
          <Route path="/home" element={
            <ProtectedRoute><HomePage /></ProtectedRoute>
          } />
          <Route path="/qr" element={
            <ProtectedRoute><QRCodePage /></ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute><HistoryPage /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute><ProfilePage /></ProtectedRoute>
          } />
          <Route path="/deposit" element={
            <ProtectedRoute><DepositPage /></ProtectedRoute>
          } />
          <Route path="/deposit/process" element={
            <ProtectedRoute><DepositProcessPage /></ProtectedRoute>
          } />
          <Route path="/deposit/success" element={
            <ProtectedRoute><DepositSuccessPage /></ProtectedRoute>
          } />
          <Route path="/deposit-process" element={
            <ProtectedRoute><DepositProcessPage /></ProtectedRoute>
          } />
          <Route path="/deposit-success" element={
            <ProtectedRoute><DepositSuccessPage /></ProtectedRoute>
          } />
          <Route path="/withdraw" element={
            <ProtectedRoute><WithdrawPage /></ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>


      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1A1A1A',
            color: '#fff',
            borderRadius: '12px',
            padding: '12px 20px',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </AuthProvider>
  );
}
