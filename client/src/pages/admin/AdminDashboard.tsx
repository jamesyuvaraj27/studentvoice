import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import PageContainer from '../../components/layout/PageContainer';
import { FileText, CheckCircle, Clock, AlertTriangle, Calendar, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';

interface Stats {
  todayComplaints: number;
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  urgentComplaints: number;
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.complaints.getStatsAdmin();
        setStats(data);
      } catch (err) {
        console.error('Failed to load global metrics:', err);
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
              Global Admin Dashboard
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              Monitoring anonymous grievances and configuration variables system-wide.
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
                  Administrative Control Panel
                </h3>
                <p style={{ fontSize: '14px', marginBottom: '24px', lineHeight: '1.6' }}>
                  You are logged in as the primary platform administrator. You have system-wide privileges to read, search, and export student grievances from all college departments, manage HOD staff accounts, create and bind department divisions, and publish notices.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                  <button onClick={() => navigate('/admin/complaints')} className="btn btn-primary">
                    <span>Manage Grievances</span>
                    <ChevronRight size={16} />
                  </button>
                  <button onClick={() => navigate('/admin/users')} className="btn btn-secondary">
                    <span>Manage HODs</span>
                  </button>
                  <button onClick={() => navigate('/admin/departments')} className="btn btn-secondary">
                    <span>Manage Departments</span>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="col col-40">
              <div className="card glass-panel" style={{ height: '100%', padding: '32px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  Admin Safeguards
                </h3>
                <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.8', paddingLeft: '16px' }}>
                  <li style={{ marginBottom: '8px' }}>
                    <strong>Permanent Deletion:</strong> Admins can hard delete complaints. Doing so removes them permanently from the PostgreSQL database.
                  </li>
                  <li style={{ marginBottom: '8px' }}>
                    <strong>Department Deletion:</strong> Cannot delete a department division if it has submitted complaints or HOD accounts linked to it.
                  </li>
                  <li>
                    <strong>HOD Password resets:</strong> Secure resets are available directly from the HOD accounts panel.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </PageContainer>
      </div>
    </div>
  );
};

export default AdminDashboard;
