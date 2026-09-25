import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import PageContainer from '../../components/layout/PageContainer';
import { FileText, CheckCircle, Clock, AlertTriangle, Calendar, ChevronRight, Activity } from 'lucide-react';
import { api } from '../../services/api';
import { Dashboard3DMetrics, Card3DTilt } from '../../components/three';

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

  const total = Math.max(1, stats?.totalComplaints || 0);

  const metricsData = [
    { label: "Today", value: stats?.todayComplaints || 0, max: Math.max(10, total), color: '#818cf8' },
    { label: "Total", value: stats?.totalComplaints || 0, max: Math.max(10, total), color: '#38bdf8' },
    { label: "Pending", value: stats?.pendingComplaints || 0, max: Math.max(10, total), color: '#fbbf24' },
    { label: "Resolved", value: stats?.resolvedComplaints || 0, max: Math.max(10, total), color: '#34d399' },
    { label: "Urgent", value: stats?.urgentComplaints || 0, max: Math.max(5, total), color: '#f87171' }
  ];

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header />
        <PageContainer>
          {/* Header */}
          <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#38bdf8', fontWeight: '600', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                <Activity size={14} />
                <span>Real-Time 3D Analytics Active</span>
              </div>
              <h1 style={{ fontSize: '28px', marginBottom: '6px', fontFamily: 'var(--font-display)', fontWeight: '800', background: 'linear-gradient(135deg, #ffffff, #cbd5e1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Global Admin Dashboard
              </h1>
              <p style={{ fontSize: '13px', color: '#94a3b8' }}>
                Monitoring anonymous grievances and institutional parameters in real-time.
              </p>
            </div>
          </div>

          {/* 3D Holographic Metric Visualizer */}
          <div style={{ marginBottom: '32px' }}>
            <Card3DTilt maxTilt={4} glareOpacity={0.1}>
              <div style={{
                borderRadius: '20px',
                background: 'rgba(15, 23, 42, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(16px)',
                padding: '24px',
                boxShadow: '0 12px 36px rgba(0,0,0,0.35)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                    3D Holographic Metric Visualizer
                  </span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                    Interactive 3D Perspective • Hover & Drag
                  </span>
                </div>
                <Dashboard3DMetrics metrics={metricsData} />
              </div>
            </Card3DTilt>
          </div>

          {/* Stats Cards Grid with 3D Tilt */}
          <div className="dashboard-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <Card3DTilt maxTilt={10}>
              <div className="stat-card" style={{ background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '20px' }}>
                <div className="stat-info">
                  <div className="stat-label" style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600' }}>Today's Complaints</div>
                  <div className="stat-value" style={{ color: '#fff', fontSize: '26px', fontWeight: '800' }}>{stats?.todayComplaints || 0}</div>
                </div>
                <div className="stat-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', borderRadius: '12px', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={20} />
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt maxTilt={10}>
              <div className="stat-card" style={{ background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '20px' }}>
                <div className="stat-info">
                  <div className="stat-label" style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600' }}>Total Received</div>
                  <div className="stat-value" style={{ color: '#fff', fontSize: '26px', fontWeight: '800' }}>{stats?.totalComplaints || 0}</div>
                </div>
                <div className="stat-icon" style={{ backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', borderRadius: '12px', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={20} />
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt maxTilt={10}>
              <div className="stat-card" style={{ background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '20px' }}>
                <div className="stat-info">
                  <div className="stat-label" style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600' }}>Pending Reviews</div>
                  <div className="stat-value" style={{ color: '#fbbf24', fontSize: '26px', fontWeight: '800' }}>{stats?.pendingComplaints || 0}</div>
                </div>
                <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', borderRadius: '12px', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Clock size={20} />
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt maxTilt={10}>
              <div className="stat-card" style={{ background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '20px' }}>
                <div className="stat-info">
                  <div className="stat-label" style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600' }}>Resolved Grievances</div>
                  <div className="stat-value" style={{ color: '#34d399', fontSize: '26px', fontWeight: '800' }}>{stats?.resolvedComplaints || 0}</div>
                </div>
                <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399', borderRadius: '12px', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircle size={20} />
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt maxTilt={10}>
              <div className="stat-card" style={{ background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '20px' }}>
                <div className="stat-info">
                  <div className="stat-label" style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600' }}>Urgent Attention</div>
                  <div className="stat-value" style={{ color: (stats?.urgentComplaints || 0) > 0 ? '#f87171' : '#fff', fontSize: '26px', fontWeight: '800' }}>
                    {stats?.urgentComplaints || 0}
                  </div>
                </div>
                <div className="stat-icon" style={{
                  backgroundColor: (stats?.urgentComplaints || 0) > 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                  color: (stats?.urgentComplaints || 0) > 0 ? '#f87171' : '#64748b',
                  borderRadius: '12px',
                  width: '42px',
                  height: '42px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <AlertTriangle size={20} />
                </div>
              </div>
            </Card3DTilt>
          </div>

          {/* Quick Actions Grid */}
          <div className="row" style={{ marginTop: '28px' }}>
            <div className="col col-60">
              <Card3DTilt maxTilt={6}>
                <div className="card glass-panel" style={{ padding: '30px', borderRadius: '20px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(16px)', height: '100%' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px', color: '#f8fafc' }}>
                    Administrative Control Panel
                  </h3>
                  <p style={{ fontSize: '13px', marginBottom: '24px', lineHeight: '1.6', color: '#94a3b8' }}>
                    System-wide privileges to triage and search anonymous student grievances across all academic departments, manage HOD personnel accounts, create departments, and broadcast institutional announcements.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                    <button 
                      onClick={() => navigate('/admin/complaints')} 
                      className="btn btn-primary"
                      style={{
                        padding: '10px 18px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                        border: 'none',
                        color: '#fff',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <span>Manage Grievances</span>
                      <ChevronRight size={16} />
                    </button>
                    <button 
                      onClick={() => navigate('/admin/users')} 
                      className="btn btn-secondary"
                      style={{
                        padding: '10px 18px',
                        borderRadius: '10px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: '#e2e8f0'
                      }}
                    >
                      <span>Manage HODs</span>
                    </button>
                    <button 
                      onClick={() => navigate('/admin/departments')} 
                      className="btn btn-secondary"
                      style={{
                        padding: '10px 18px',
                        borderRadius: '10px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: '#e2e8f0'
                      }}
                    >
                      <span>Manage Departments</span>
                    </button>
                  </div>
                </div>
              </Card3DTilt>
            </div>
            
            <div className="col col-40">
              <Card3DTilt maxTilt={6}>
                <div className="card glass-panel" style={{ height: '100%', padding: '30px', borderRadius: '20px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(16px)' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px', color: '#f8fafc' }}>
                    Security Directives
                  </h3>
                  <ul style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.8', paddingLeft: '16px', margin: 0 }}>
                    <li style={{ marginBottom: '8px' }}>
                      <strong style={{ color: '#f1f5f9' }}>Zero-Knowledge Shield:</strong> No IP or client hardware fingerprint is logged during submission.
                    </li>
                    <li style={{ marginBottom: '8px' }}>
                      <strong style={{ color: '#f1f5f9' }}>Permanent Removal:</strong> Hard deletions completely purge records from PostgreSQL.
                    </li>
                    <li>
                      <strong style={{ color: '#f1f5f9' }}>HOD Account Isolation:</strong> Each department head only accesses department-scoped reports.
                    </li>
                  </ul>
                </div>
              </Card3DTilt>
            </div>
          </div>
        </PageContainer>
      </div>
    </div>
  );
};

export default AdminDashboard;
