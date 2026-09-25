import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, User, Lock, AlertTriangle, ArrowLeft } from 'lucide-react';
import { api, type ApiError } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { CyberGrid3D, Card3DTilt, FloatingBadge3D } from '../../components/three';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const data = await api.auth.login({ username, password });
      login(data.token, data.user);
      
      if (data.user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/hod/dashboard');
      }
    } catch (err: any) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      background: '#070913',
      overflow: 'hidden'
    }}>
      {/* 3D Moving Perspective Cyber Grid */}
      <CyberGrid3D gridColor="#6366f1" />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 10 }}>
        <Card3DTilt maxTilt={8} glareOpacity={0.2}>
          <div style={{
            borderRadius: '24px',
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(99, 102, 241, 0.2)',
            backdropFilter: 'blur(20px)',
            padding: '36px 32px'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                <FloatingBadge3D type="lock" size={80} color="#6366f1" />
              </div>
              <h1 style={{ fontSize: '26px', marginBottom: '6px', fontFamily: 'var(--font-display)', fontWeight: '800', background: 'linear-gradient(135deg, #ffffff, #cbd5e1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Staff Authentication
              </h1>
              <p style={{ fontSize: '13px', color: '#94a3b8' }}>Secure Administration & HOD Access</p>
            </div>

            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '10px',
                color: '#f87171',
                fontSize: '13px',
                marginBottom: '20px'
              }}>
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: '18px' }}>
                <label className="form-label" htmlFor="username" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Username</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '13px', color: '#94a3b8' }}>
                    <User size={18} />
                  </span>
                  <input
                    id="username"
                    type="text"
                    className="input-field"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    style={{ paddingLeft: '48px', background: 'rgba(7, 9, 19, 0.65)', borderColor: 'rgba(255, 255, 255, 0.12)', color: '#f8fafc' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '26px' }}>
                <label className="form-label" htmlFor="password" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '13px', color: '#94a3b8' }}>
                    <Lock size={18} />
                  </span>
                  <input
                    id="password"
                    type="password"
                    className="input-field"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    style={{ paddingLeft: '48px', background: 'rgba(7, 9, 19, 0.65)', borderColor: 'rgba(255, 255, 255, 0.12)', color: '#f8fafc' }}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{
                  width: '100%',
                  padding: '13px 18px',
                  fontSize: '15px',
                  fontWeight: '700',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)',
                  border: 'none',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
                disabled={loading}
              >
                {loading ? (
                  <span>Verifying credentials...</span>
                ) : (
                  <>
                    <LogIn size={18} />
                    <span>Sign In</span>
                  </>
                )}
              </button>
            </form>
            
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => navigate('/')}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '13px',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ArrowLeft size={14} />
                <span>Return to Student Portal</span>
              </button>
            </div>
          </div>
        </Card3DTilt>
      </div>
    </div>
  );
};

export default LoginPage;
