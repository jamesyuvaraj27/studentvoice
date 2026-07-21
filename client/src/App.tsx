import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import api from './services/api';
import { useAuthStore } from './store/authStore';

// Import Layout Guards
import AuthGuard from './guards/AuthGuard';
import RoleGuard from './guards/RoleGuard';

// Import Public/Student Pages
import HomePage from './pages/student/HomePage';
import ComplaintPage from './pages/student/ComplaintPage';
import SuccessPage from './pages/student/SuccessPage';
import LoginPage from './pages/auth/LoginPage';

// Import Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDepartments from './pages/admin/AdminDepartments';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';

// Import HOD Pages
import HodDashboard from './pages/hod/HodDashboard';
import HodComplaints from './pages/hod/HodComplaints';
import HodAnnouncements from './pages/hod/HodAnnouncements';

// Simple 404 Component
const NotFoundPage: React.FC = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      backgroundColor: 'var(--bg-primary)',
      textAlign: 'center'
    }}>
      <h1 style={{ fontSize: '72px', color: 'var(--accent-color)', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>404</h1>
      <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', maxWidth: '400px' }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <a href="/" className="btn btn-primary" style={{ padding: '10px 20px' }}>
        Return to Home
      </a>
    </div>
  );
};

export const App: React.FC = () => {
  const [initializing, setInitializing] = useState(true);
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const data = await api.auth.getMe();
        if (data && data.user) {
          login(data.token, data.user);
        }
      } catch (err) {
        // Silent catch: cookie expired or not present
      } finally {
        setInitializing(false);
      }
    };
    restoreSession();
  }, [login]);

  if (initializing) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)'
      }}>
        <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '50%' }}></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Student Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/submit" element={<ComplaintPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Staff Area */}
        <Route element={<AuthGuard />}>
          {/* Admin Scoped Portal */}
          <Route element={<RoleGuard allowedRole="ADMIN" />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/complaints" element={<AdminComplaints />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/departments" element={<AdminDepartments />} />
            <Route path="/admin/announcements" element={<AdminAnnouncements />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          {/* HOD Scoped Portal */}
          <Route element={<RoleGuard allowedRole="HOD" />}>
            <Route path="/hod/dashboard" element={<HodDashboard />} />
            <Route path="/hod/complaints" element={<HodComplaints />} />
            <Route path="/hod/announcements" element={<HodAnnouncements />} />
            <Route path="/hod" element={<Navigate to="/hod/dashboard" replace />} />
          </Route>
        </Route>

        {/* Fallback 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
};

export default App;
