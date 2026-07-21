import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Home, FileText } from 'lucide-react';

export const SuccessPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at center, rgba(16, 185, 129, 0.05), transparent 60%), var(--bg-primary)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div className="glass-panel success-card" style={{ animation: 'slideUp 0.4s ease-out' }}>
        <div className="success-icon-wrapper">
          <CheckCircle size={40} />
        </div>
        
        <h1 style={{ fontSize: '32px', marginBottom: '16px', fontFamily: 'var(--font-display)', fontWeight: '700' }}>
          Grievance Logged Successfully
        </h1>
        
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: '1.7' }}>
          Your complaint has been processed and forwarded to the target department HOD and administrator panel. To maintain total student privacy, no tracking code, references, or transaction receipts are created.
        </p>

        <div style={{
          padding: '16px 20px',
          backgroundColor: 'var(--bg-primary)',
          border: '1px dashed var(--border-color)',
          borderRadius: 'var(--border-radius-sm)',
          fontSize: '13px',
          color: 'var(--text-muted)',
          textAlign: 'left',
          marginBottom: '32px',
          lineHeight: '1.6'
        }}>
          💡 <strong>What happens next?</strong> The department Head will review the grievance and transition the status (New → Under Review → Assigned → Resolved). Watch the home page Notice Board for any general administrative announcements or policy actions relating to recent issues.
        </div>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <button 
            onClick={() => navigate('/')} 
            className="btn btn-secondary"
            style={{ padding: '12px 20px' }}
          >
            <Home size={16} />
            <span>Return Home</span>
          </button>
          
          <button 
            onClick={() => navigate('/submit')} 
            className="btn btn-primary"
            style={{ padding: '12px 20px' }}
          >
            <FileText size={16} />
            <span>Submit Another</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;
