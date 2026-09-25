import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ParticleWaveBackground, StatusOrb3D, Card3DTilt } from '../../components/three';

export const SuccessPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Trigger celebratory confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10b981', '#38bdf8', '#6366f1', '#fbbf24']
    });
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      position: 'relative',
      background: '#070913',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      overflow: 'hidden'
    }}>
      {/* 3D Dynamic Particle Background */}
      <ParticleWaveBackground particleColor="#10b981" speed={0.6} />

      <div style={{ position: 'relative', zIndex: 10, maxWidth: '580px', width: '100%' }}>
        <Card3DTilt maxTilt={10} glareOpacity={0.2}>
          <div style={{
            borderRadius: '24px',
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 40px rgba(16, 185, 129, 0.15)',
            backdropFilter: 'blur(20px)',
            padding: '40px 32px',
            textAlign: 'center'
          }}>
            
            {/* 3D Glowing Procedural Status Orb */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <StatusOrb3D status="SUCCESS" size={160} />
            </div>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '50px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#34d399',
              marginBottom: '16px'
            }}>
              <CheckCircle2 size={14} />
              <span>Encrypted Transmission Successful</span>
            </div>
            
            <h1 style={{
              fontSize: '32px',
              marginBottom: '14px',
              fontFamily: 'var(--font-display)',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #ffffff, #94a3b8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Grievance Logged Securely
            </h1>
            
            <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '28px', lineHeight: '1.6' }}>
              Your complaint has been securely dispatched to the designated department Head (HOD) and College Administration. To uphold zero-knowledge privacy, no identifying logs or session cookies were recorded.
            </p>

            <div style={{
              padding: '16px 18px',
              backgroundColor: 'rgba(7, 9, 19, 0.6)',
              border: '1px dashed rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              fontSize: '12px',
              color: '#cbd5e1',
              textAlign: 'left',
              marginBottom: '32px',
              lineHeight: '1.6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', color: '#38bdf8', fontWeight: '600' }}>
                <Sparkles size={14} />
                <span>Next Lifecycle Stage</span>
              </div>
              The department Head will triage the grievance and advance its status. Check the public Notice Board on the home page for institutional bulletins regarding broad feedback topics.
            </div>

            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                onClick={() => navigate('/')} 
                className="btn btn-secondary"
                style={{
                  padding: '12px 22px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#e2e8f0',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Home size={16} />
                <span>Return to Home</span>
              </button>
              
              <button 
                onClick={() => navigate('/submit')} 
                className="btn btn-primary"
                style={{
                  padding: '12px 22px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
                  color: '#fff',
                  fontWeight: '600',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FileText size={16} />
                <span>Submit Another</span>
              </button>
            </div>
          </div>
        </Card3DTilt>
      </div>
    </div>
  );
};

export default SuccessPage;
