import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import PageContainer from '../../components/layout/PageContainer';
import { FileText, CheckCircle, Clock, AlertTriangle, Calendar, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';

interface Stats {
  todayComplaints: number;
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  urgentComplaints: number;
}

export const HodDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.complaints.getStatsHod();
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Header />
          <PageContainer>
            <div className="skeleton skeleton-title" style={{ width: '40%' }}></div>
            <div className="dashboard-stats" style={{ marginTop: '24px' }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton" style={{ height: '100px', borderRadius: 'var(--border-radius-md)' }}></div>
              ))}
            </div>
          </PageContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header />
        <PageContainer>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '28px', marginBottom: '8px', fontFamily: 'var(--font-display)', fontWeight: '700' }}>
              Welcome back, {user?.username}
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              Here is the current grievance overview for the <strong>{user?.department?.name} ({user?.department?.code})</strong> department.
            </p>
          </div>

          {/* Stats Cards Grid */}
          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Today's Complaints</div>
                <div className="stat-value">{stats?.todayComplaints || 0}</div>
              </div>
              <div className="stat-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-color)' }}>
                <Calendar size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Total Received</div>
                <div className="stat-value">{stats?.totalComplaints || 0}</div>
              </div>
              <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--color-info)' }}>
                <FileText size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Pending Reviews</div>
                <div className="stat-value">{stats?.pendingComplaints || 0}</div>
              </div>
              <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' }}>
                <Clock size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Resolved Grievances</div>
                <div className="stat-value">{stats?.resolvedComplaints || 0}</div>
              </div>
              <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>
                <CheckCircle size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <div className="stat-label">Urgent Attention</div>
                <div className="stat-value" style={{ color: (stats?.urgentComplaints || 0) > 0 ? 'var(--color-danger)' : 'inherit' }}>
                  {stats?.urgentComplaints || 0}
                </div>
              </div>
              <div className="stat-icon" style={{
                backgroundColor: (stats?.urgentComplaints || 0) > 0 ? 'var(--color-danger-bg)' : 'var(--bg-tertiary)',
                color: (stats?.urgentComplaints || 0) > 0 ? 'var(--color-danger)' : 'var(--text-muted)'
              }}>
                <AlertTriangle size={20} />
              </div>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="row" style={{ marginTop: '32px' }}>
            <div className="col col-60">
              <div className="card glass-panel" style={{ padding: '32px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  Department Overview
                </h3>
                <p style={{ fontSize: '14px', marginBottom: '24px', lineHeight: '1.6' }}>
                  You are viewing the scoped dashboard for the <strong>{user?.department?.name}</strong> department. 
                  All complaints assigned here are submitted completely anonymously by students. Use the complaints section to review details, advance the status pipeline, and resolve student issues.
                </p>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button onClick={() => navigate('/hod/complaints')} className="btn btn-primary">
                    <span>Manage Complaints</span>
                    <ChevronRight size={16} />
                  </button>
                  <button onClick={() => navigate('/hod/announcements')} className="btn btn-secondary">
                    <span>Manage Announcements</span>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="col col-40">
              <div className="card glass-panel" style={{ height: '100%', padding: '32px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  Security & Anonymity Note
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '16px' }}>
                  🔒 <strong>Grievance Integrity:</strong> The database schema contains zero logs pointing to the submitting student. Ensure all administrative communications avoid tracing specific individuals to safeguard the integrity of this whistleblowing platform.
                </p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                  📅 <strong>Retention Policy:</strong> Grievance logs are stored for one academic year by default before administrative archiving.
                </p>
              </div>
            </div>
          </div>
        </PageContainer>
      </div>
    </div>
  );
};

export default HodDashboard;
