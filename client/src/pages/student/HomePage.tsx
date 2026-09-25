import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, MessageSquareWarning, Megaphone, Lock, Sparkles, LogIn, ArrowRight, EyeOff, Zap } from 'lucide-react';
import api from '../../services/api';
import { ParticleWaveBackground, Hero3DCanvas, Card3DTilt, FloatingBadge3D } from '../../components/three';

interface Announcement {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export const HomePage: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const data = await api.announcements.getActive();
        setAnnouncements(data);
      } catch (err) {
        console.error('Failed to load active notices:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      position: 'relative',
      background: '#070913',
      color: '#f8fafc',
      display: 'flex',
      flexDirection: 'column',
      overflowX: 'hidden'
    }}>
      {/* 3D Dynamic Particle Wave Background */}
      <ParticleWaveBackground particleColor="#6366f1" speed={0.9} />

      {/* Student Nav Header */}
      <header style={{
        height: '76px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(16px)',
        backgroundColor: 'rgba(7, 9, 19, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        maxWidth: '1300px',
        width: '100%',
        margin: '0 auto',
        position: 'relative',
        zIndex: 20
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366f1, #38bdf8)',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '800',
            color: '#fff',
            fontSize: '15px',
            letterSpacing: '0.5px'
          }}>
            SV
          </div>
          <div>
            <span style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'var(--font-display)', letterSpacing: '-0.3px', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              StudentVoice
            </span>
            <span style={{ display: 'block', fontSize: '10px', color: '#38bdf8', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase' }}>
              3D Secure Portal
            </span>
          </div>
        </div>
        
        <button 
          onClick={() => navigate('/login')} 
          className="btn btn-ghost" 
          style={{ 
            fontSize: '13px', 
            padding: '8px 18px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <LogIn size={15} color="#38bdf8" />
          <span style={{ color: '#e2e8f0', fontWeight: '500' }}>Staff Login</span>
        </button>
      </header>

      {/* Main Hero & Content */}
      <main style={{ 
        flex: 1, 
        padding: '30px 24px 60px', 
        maxWidth: '1240px', 
        width: '100%', 
        margin: '0 auto', 
        display: 'flex', 
        flexDirection: 'column', 
        position: 'relative', 
        zIndex: 10 
      }}>
        
        {/* Notice / Announcement Section */}
        {!loading && announcements.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <Card3DTilt maxTilt={6} glareOpacity={0.15}>
              <div style={{
                padding: '16px 20px',
                borderRadius: '16px',
                background: 'rgba(15, 23, 42, 0.65)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                boxShadow: '0 8px 32px rgba(239, 68, 68, 0.12)',
                backdropFilter: 'blur(12px)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.4)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', padding: '3px 8px', borderRadius: '6px' }}>
                    <Megaphone size={12} />
                    Active Bulletin
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {announcements.map((a) => (
                    <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontWeight: '600', fontSize: '14px', color: '#f1f5f9' }}>{a.title}</span>
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card3DTilt>
          </div>
        )}

        {/* Hero Section with Interactive 3D Canvas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '40px',
          alignItems: 'center',
          margin: '20px 0 50px'
        }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: 'rgba(99, 102, 241, 0.12)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '50px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#818cf8',
              marginBottom: '20px',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.2)'
            }}>
              <Sparkles size={14} />
              <span>100% Encrypted & Anonymous Redressal</span>
            </div>

            <h1 style={{
              fontSize: 'clamp(36px, 5vw, 54px)',
              lineHeight: '1.1',
              fontFamily: 'var(--font-display)',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #ffffff 20%, #94a3b8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '20px',
              letterSpacing: '-1px'
            }}>
              Your Voice Matters.<br />
              <span style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #38bdf8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Zero Identity Footprint.
              </span>
            </h1>
            
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: '#94a3b8', marginBottom: '32px', maxWidth: '520px' }}>
              Direct line to department HODs and College Admin. No login credentials, no tracking IP addresses, and real-time anonymous token tracking.
            </p>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <button 
                onClick={() => navigate('/submit')} 
                className="btn btn-primary" 
                style={{ 
                  padding: '14px 28px', 
                  fontSize: '15px', 
                  fontWeight: '600',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  border: 'none',
                  color: '#fff',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
              >
                <MessageSquareWarning size={18} />
                <span>Submit Grievance</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Interactive 3D Holographic Polyhedron & Rings */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <Hero3DCanvas />
            <div style={{
              position: 'absolute',
              bottom: '10px',
              padding: '6px 14px',
              borderRadius: '20px',
              background: 'rgba(15, 23, 42, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: '11px',
              color: '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backdropFilter: 'blur(8px)'
            }}>
              <Zap size={12} color="#38bdf8" />
              <span>Interactive 3D Hologram • Drag & Move Mouse</span>
            </div>
          </div>
        </div>

        {/* 3D Features & Security Cards with Tilt and Specular Reflection */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          marginTop: '20px'
        }}>
          <Card3DTilt maxTilt={12}>
            <div style={{
              padding: '30px',
              borderRadius: '20px',
              background: 'rgba(15, 23, 42, 0.65)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(16px)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 12px 32px rgba(0,0,0,0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(99, 102, 241, 0.15)',
                  color: '#818cf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(99, 102, 241, 0.3)'
                }}>
                  <Lock size={22} />
                </div>
                <FloatingBadge3D type="lock" size={60} color="#6366f1" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px', color: '#f8fafc' }}>Total Anonymity</h3>
              <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#94a3b8', margin: 0 }}>
                Zero database columns for personal identity. No IP addresses, device identifiers, or tracking cookies stored anywhere.
              </p>
            </div>
          </Card3DTilt>

          <Card3DTilt maxTilt={12}>
            <div style={{
              padding: '30px',
              borderRadius: '20px',
              background: 'rgba(15, 23, 42, 0.65)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(16px)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 12px 32px rgba(0,0,0,0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#34d399',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(16, 185, 129, 0.3)'
                }}>
                  <ShieldCheck size={22} />
                </div>
                <FloatingBadge3D type="shield" size={60} color="#10b981" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px', color: '#f8fafc' }}>Bot-Proof Security</h3>
              <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#94a3b8', margin: 0 }}>
                High-speed in-memory math challenges prevent malicious automated submissions without intrusive reCAPTCHAs.
              </p>
            </div>
          </Card3DTilt>

          <Card3DTilt maxTilt={12}>
            <div style={{
              padding: '30px',
              borderRadius: '20px',
              background: 'rgba(15, 23, 42, 0.65)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(16px)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 12px 32px rgba(0,0,0,0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(56, 189, 248, 0.3)'
                }}>
                  <EyeOff size={22} />
                </div>
                <FloatingBadge3D type="cube" size={60} color="#38bdf8" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '10px', color: '#f8fafc' }}>Direct Authority Dispatch</h3>
              <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#94a3b8', margin: 0 }}>
                Complaints route directly to the designated HOD or Academic Principal with automated audit tracking.
              </p>
            </div>
          </Card3DTilt>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        padding: '24px',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        textAlign: 'center',
        fontSize: '13px',
        color: '#64748b',
        position: 'relative',
        zIndex: 10,
        backgroundColor: 'rgba(7, 9, 19, 0.85)'
      }}>
        <p>© 2026 StudentVoice 3D Portal. Built in support of academic integrity and student welfare.</p>
      </footer>
    </div>
  );
};

export default HomePage;
