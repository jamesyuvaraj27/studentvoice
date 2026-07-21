import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, MessageSquareWarning, Megaphone, Lock, Sparkles, LogIn } from 'lucide-react';
import api from '../../services/api';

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
      background: 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.08), transparent 45%), radial-gradient(circle at bottom left, rgba(59, 130, 246, 0.08), transparent 45%), var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Student Nav Header */}
      <header style={{
        height: '70px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'between',
        padding: '0 32px',
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, var(--accent-color), var(--color-info))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: '#fff',
            fontSize: '14px'
          }}>
            SV
          </div>
          <span style={{ fontSize: '16px', fontWeight: 'bold', fontFamily: 'var(--font-display)' }}>
            StudentVoice
          </span>
        </div>
        
        <button onClick={() => navigate('/login')} className="btn btn-ghost" style={{ fontSize: '13px', marginLeft: 'auto' }}>
          <LogIn size={16} />
          <span>Staff Login</span>
        </button>
      </header>

      {/* Main Hero & Content */}
      <main style={{ flex: 1, padding: '40px 24px', maxWidth: '900px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        
        {/* Notice/Announcement Section */}
        {!loading && announcements.length > 0 && (
          <div className="announcements-list">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '4px' }}>
              <span className="marquee-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--color-danger)', color: '#fff', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', padding: '4px 8px', borderRadius: '4px' }}>
                <Megaphone size={12} />
                Notice Board
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {announcements.map((a) => (
                <div key={a.id} className="announcement-item">
                  <div className="announcement-header">
                    <h3 className="announcement-title">{a.title}</h3>
                    <span className="announcement-date">
                      {new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <p className="announcement-desc">{a.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hero Section */}
        <div style={{ textAlign: 'center', margin: '48px 0' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '50px',
            fontSize: '12px',
            fontWeight: '600',
            color: 'var(--accent-color)',
            marginBottom: '24px'
          }}>
            <Sparkles size={14} />
            <span>Secure & Completely Confidential Complaint Portal</span>
          </div>

          <h1 style={{
            fontSize: '56px',
            lineHeight: '1.1',
            fontFamily: 'var(--font-display)',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #fff 30%, var(--text-secondary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '24px'
          }}>
            Express your concerns.<br />Protect your identity.
          </h1>
          
          <p style={{ fontSize: '18px', maxWidth: '600px', margin: '0 auto 40px', color: 'var(--text-secondary)' }}>
            Submit grievances directly to your department Head (HOD) or the College Administration. No sign-ups, no tracking cookies, and zero trace.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button 
              onClick={() => navigate('/submit')} 
              className="btn btn-primary" 
              style={{ padding: '14px 28px', fontSize: '16px', borderRadius: 'var(--border-radius-md)' }}
            >
              <MessageSquareWarning size={18} />
              <span>Submit Grievance</span>
            </button>
          </div>
        </div>

        {/* Trust pillars / Grid */}
        <div className="row" style={{ marginTop: '24px' }}>
          <div className="col">
            <div className="card glass-panel" style={{ height: '100%', padding: '32px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                color: 'var(--accent-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px'
              }}>
                <Lock size={20} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Total Anonymity</h3>
              <p style={{ fontSize: '14px' }}>
                No database columns exist for names, roll numbers, or emails. We do not log IP addresses, browser cookies, or system user-agents.
              </p>
            </div>
          </div>

          <div className="col">
            <div className="card glass-panel" style={{ height: '100%', padding: '32px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px'
              }}>
                <ShieldCheck size={20} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Secured Seeding</h3>
              <p style={{ fontSize: '14px' }}>
                All actions run through locally generated math challenges to stop spam bots. Verified safely inside memory without third-party trackers.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        padding: '32px 24px',
        borderTop: '1px solid var(--border-color)',
        textAlign: 'center',
        fontSize: '13px',
        color: 'var(--text-muted)'
      }}>
        <p>© 2026 StudentVoice Portal. Built in support of academic integrity and student welfare.</p>
      </footer>
    </div>
  );
};

export default HomePage;
