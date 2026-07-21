import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import PageContainer from '../../components/layout/PageContainer';
import { Plus, Key, X, AlertTriangle } from 'lucide-react';
import api, { type ApiError } from '../../services/api';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface HOD {
  id: string;
  username: string;
  role: string;
  isActive: boolean;
  departmentId: string;
  createdAt: string;
  department: {
    name: string;
    code: string;
  };
}

export const AdminUsers: React.FC = () => {
  const [hods, setHods] = useState<HOD[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedHod, setSelectedHod] = useState<HOD | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [deptId, setDeptId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [hodData, deptData] = await Promise.all([
        api.users.getAll(),
        api.departments.getAllAdmin(),
      ]);
      setHods(hodData);
      setDepartments(deptData);
    } catch (err) {
      console.error('Failed to load user management data:', err);
      setError('Failed to retrieve HOD user list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setUsername('');
    setPassword('');
    setDeptId('');
    setFormError(null);
    setValidationErrors({});
    setCreateModalOpen(true);
  };

  const openResetModal = (hod: HOD) => {
    setSelectedHod(hod);
    setNewPassword('');
    setFormError(null);
    setValidationErrors({});
    setResetModalOpen(true);
  };

  const handleCreateHOD = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setValidationErrors({});

    if (!username || !password || !deptId) {
      setFormError('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      await api.users.create({
        username,
        password,
        departmentId: deptId,
      });

      setCreateModalOpen(false);
      await fetchData();
    } catch (err: any) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'VALIDATION_ERROR' && apiErr.details) {
        const errors: Record<string, string> = {};
        apiErr.details.forEach((d) => {
          errors[d.field] = d.message;
        });
        setValidationErrors(errors);
      } else {
        setFormError(apiErr.message || 'Failed to create HOD account.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHod) return;

    setFormError(null);
    setValidationErrors({});

    if (!newPassword) {
      setFormError('Password is required.');
      return;
    }

    setSubmitting(true);
    try {
      await api.users.resetPassword(selectedHod.id, {
        newPassword,
      });

      setResetModalOpen(false);
      alert(`Password for HOD '${selectedHod.username}' has been reset successfully.`);
    } catch (err: any) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'VALIDATION_ERROR' && apiErr.details) {
        const errors: Record<string, string> = {};
        apiErr.details.forEach((d) => {
          errors[d.field] = d.message;
        });
        setValidationErrors(errors);
      } else {
        setFormError(apiErr.message || 'Failed to reset password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header />
        <PageContainer>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <div>
              <h1 style={{ fontSize: '28px', marginBottom: '8px', fontFamily: 'var(--font-display)', fontWeight: '700' }}>
                HOD User Accounts
              </h1>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Provision and configure account credentials for department heads.
              </p>
            </div>
            
            <button onClick={openCreateModal} className="btn btn-primary">
              <Plus size={16} />
              <span>Create HOD Account</span>
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '16px',
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 'var(--border-radius-md)',
              color: 'var(--color-danger)',
              marginBottom: '24px'
            }}>
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Data List */}
          {loading ? (
            <div className="table-container" style={{ border: 'none' }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton" style={{ height: '52px', marginBottom: '8px', borderRadius: '4px' }}></div>
              ))}
            </div>
          ) : hods.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No HOD user accounts provisioned yet.
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Assigned Department</th>
                    <th>Department Code</th>
                    <th>Date Created</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {hods.map((h) => (
                    <tr key={h.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{h.username}</td>
                      <td>{h.department?.name}</td>
                      <td style={{ fontWeight: '500' }}>{h.department?.code}</td>
                      <td>{new Date(h.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={() => openResetModal(h)} 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          title="Reset Password"
                        >
                          <Key size={14} style={{ marginRight: '4px', verticalAlign: 'text-bottom' }} />
                          <span>Reset Password</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Create Modal */}
          {createModalOpen && (
            <div className="modal-overlay" onClick={() => setCreateModalOpen(false)}>
              <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h3 style={{ fontSize: '20px' }}>Create HOD Account</h3>
                  <button onClick={() => setCreateModalOpen(false)} className="btn btn-ghost" style={{ padding: '4px', borderRadius: '50%' }}>
                    <X size={20} />
                  </button>
                </div>

                {formError && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    backgroundColor: 'var(--color-danger-bg)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    borderRadius: 'var(--border-radius-sm)',
                    color: 'var(--color-danger)',
                    fontSize: '13px',
                    marginBottom: '20px'
                  }}>
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleCreateHOD}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="username">Username</label>
                    <input
                      id="username"
                      type="text"
                      className={`input-field ${validationErrors.username ? 'error' : ''}`}
                      placeholder="e.g. cse_hod"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.username && <span className="error-text">{validationErrors.username}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="password">Temporary Password</label>
                    <input
                      id="password"
                      type="password"
                      className={`input-field ${validationErrors.password ? 'error' : ''}`}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.password && <span className="error-text">{validationErrors.password}</span>}
                  </div>

                  <div className="form-group" style={{ marginBottom: '28px' }}>
                    <label className="form-label" htmlFor="department">Assign Department</label>
                    <select
                      id="department"
                      className={`input-field ${validationErrors.departmentId ? 'error' : ''}`}
                      value={deptId}
                      onChange={(e) => setDeptId(e.target.value)}
                      disabled={submitting}
                      required
                    >
                      <option value="">Select department...</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                    {validationErrors.departmentId && <span className="error-text">{validationErrors.departmentId}</span>}
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setCreateModalOpen(false)} className="btn btn-secondary" disabled={submitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? 'Creating...' : 'Create Account'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Reset Modal */}
          {resetModalOpen && selectedHod && (
            <div className="modal-overlay" onClick={() => setResetModalOpen(false)}>
              <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h3 style={{ fontSize: '20px' }}>Reset Password</h3>
                  <button onClick={() => setResetModalOpen(false)} className="btn btn-ghost" style={{ padding: '4px', borderRadius: '50%' }}>
                    <X size={20} />
                  </button>
                </div>

                <div style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '20px',
                  lineHeight: '1.6'
                }}>
                  You are resetting the password for the HOD account: <strong>{selectedHod.username}</strong> ({selectedHod.department?.code}).
                </div>

                {formError && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    backgroundColor: 'var(--color-danger-bg)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    borderRadius: 'var(--border-radius-sm)',
                    color: 'var(--color-danger)',
                    fontSize: '13px',
                    marginBottom: '20px'
                  }}>
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleResetPassword}>
                  <div className="form-group" style={{ marginBottom: '28px' }}>
                    <label className="form-label" htmlFor="newPassword">New Password</label>
                    <input
                      id="newPassword"
                      type="password"
                      className={`input-field ${validationErrors.newPassword ? 'error' : ''}`}
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.newPassword && <span className="error-text">{validationErrors.newPassword}</span>}
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setResetModalOpen(false)} className="btn btn-secondary" disabled={submitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? 'Resetting...' : 'Reset Password'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </PageContainer>
      </div>
    </div>
  );
};

export default AdminUsers;
