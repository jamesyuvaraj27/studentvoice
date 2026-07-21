import React, { useEffect, useState } from 'react';
import { Sun, Moon, User, Menu } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLayoutStore } from '../../store/layoutStore';

export const Header: React.FC = () => {
  const { user } = useAuthStore();
  const { toggleSidebar } = useLayoutStore();
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
      setIsLight(true);
    }
  }, []);

  const toggleTheme = () => {
    if (isLight) {
      document.body.classList.remove('light-theme');
      localStorage.setItem('theme', 'dark');
      setIsLight(false);
    } else {
      document.body.classList.add('light-theme');
      localStorage.setItem('theme', 'light');
      setIsLight(true);
    }
  };

  if (!user) return null;

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button 
          onClick={toggleSidebar} 
          className="btn btn-ghost menu-toggle-btn" 
          style={{ padding: '8px', border: 'none' }}
          title="Toggle Navigation"
        >
          <Menu size={20} />
        </button>
        <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>
          {user.role === 'ADMIN' ? 'Global Admin Panel' : `${user.department?.code || ''} HOD Dashboard`}
        </h2>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme} 
          className="btn btn-ghost" 
          style={{ padding: '8px', borderRadius: '50%', width: '36px', height: '36px' }}
          title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {isLight ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* User Info Capsule */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)'
          }}>
            <User size={16} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
              {user.username}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {user.role === 'ADMIN' ? 'Administrator' : user.department?.name || 'HOD'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
