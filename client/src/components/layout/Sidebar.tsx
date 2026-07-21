import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquareWarning, 
  Users, 
  Building2, 
  Megaphone, 
  LogOut 
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLayoutStore } from '../../store/layoutStore';
import api from '../../services/api';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useLayoutStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch (err) {
      console.error('Logout error:', err);
    }
    setSidebarOpen(false);
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';
  const closeSidebarOnMobile = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      {sidebarOpen && (
        <div 
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--accent-color), var(--color-info))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: '#fff'
          }}>
            SV
          </div>
          <span style={{ fontSize: '18px', fontWeight: 'bold', fontFamily: 'var(--font-display)' }}>
            StudentVoice
          </span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          {isAdmin ? (
            <>
              {/* Admin Links */}
              <NavLink 
                to="/admin/dashboard" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink 
                to="/admin/complaints" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <MessageSquareWarning size={18} />
                <span>Complaints</span>
              </NavLink>
              <NavLink 
                to="/admin/users" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <Users size={18} />
                <span>HOD Accounts</span>
              </NavLink>
              <NavLink 
                to="/admin/departments" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <Building2 size={18} />
                <span>Departments</span>
              </NavLink>
              <NavLink 
                to="/admin/announcements" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <Megaphone size={18} />
                <span>Announcements</span>
              </NavLink>
            </>
          ) : (
            <>
              {/* HOD Links */}
              <NavLink 
                to="/hod/dashboard" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink 
                to="/hod/complaints" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <MessageSquareWarning size={18} />
                <span>Complaints</span>
              </NavLink>
              <NavLink 
                to="/hod/announcements" 
                onClick={closeSidebarOnMobile}
                className={({ isActive }) => `btn btn-ghost ${isActive ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
              >
                <Megaphone size={18} />
                <span>Announcements</span>
              </NavLink>
            </>
          )}
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <button 
            onClick={handleLogout}
            className="btn btn-ghost" 
            style={{ width: '100%', justifyContent: 'flex-start', padding: '12px 16px', color: 'var(--color-danger)' }}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
