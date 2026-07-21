import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import PageContainer from '../../components/layout/PageContainer';
import { Plus, Trash2, Edit2, X, AlertTriangle } from 'lucide-react';
import api, { type ApiError } from '../../services/api';

interface Department {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  createdAt: string;
}

export const AdminDepartments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modals States
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [isActive, setIsActive] = useState(true);
  
  // Validation Errors
  const [formError, setFormError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      // Admin page displays all departments, including inactive ones
      const data = await api.departments.getAllAdmin();
      setDepartments(data);
    } catch (err) {
      console.error('Failed to load departments:', err);
      setError('Failed to retrieve department division list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openCreateModal = () => {
    setName('');
    setCode('');
    setFormError(null);
    setValidationErrors({});
    setModalOpen(true);
  };

  const openEditModal = (d: Department) => {
    setEditingDepartment(d);
    setName(d.name);
    setCode(d.code);
    setIsActive(d.isActive);
    setFormError(null);
    setValidationErrors({});
    setEditModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setValidationErrors({});

    if (!name || !code) {
      setFormError('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      await api.departments.create({
        name,
        code: code.toUpperCase().trim(),
      });

      setModalOpen(false);
      await fetchDepartments();
    } catch (err: any) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'VALIDATION_ERROR' && apiErr.details) {
        const errors: Record<string, string> = {};
        apiErr.details.forEach((d) => {
          errors[d.field] = d.message;
        });
        setValidationErrors(errors);
      } else {
        setFormError(apiErr.message || 'Failed to create department.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setValidationErrors({});

    if (!name || !code) {
      setFormError('Please fill in all fields.');
      return;
    }

    if (!editingDepartment) return;

    setSubmitting(true);
    try {
      await api.departments.update(editingDepartment.id, {
        name,
        code: code.toUpperCase().trim(),
        isActive,
      });

      setEditModalOpen(false);
      await fetchDepartments();
    } catch (err: any) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'VALIDATION_ERROR' && apiErr.details) {
        const errors: Record<string, string> = {};
        apiErr.details.forEach((d) => {
          errors[d.field] = d.message;
        });
        setValidationErrors(errors);
      } else {
        setFormError(apiErr.message || 'Failed to update department.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, deptCode: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete the department: ${deptCode}?`)) {
      return;
    }

    try {
      await api.departments.delete(id);
      await fetchDepartments();
    } catch (err: any) {
      const apiErr = err as ApiError;
      alert(apiErr.message || 'Failed to delete department.');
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
                Department Divisions
              </h1>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Create, inspect, and delete academic and administrative departments.
              </p>
            </div>
            
            <button onClick={openCreateModal} className="btn btn-primary">
              <Plus size={16} />
              <span>Add Department</span>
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

          {/* Department List */}
          {loading ? (
            <div className="table-container" style={{ border: 'none' }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton" style={{ height: '52px', marginBottom: '8px', borderRadius: '4px' }}></div>
              ))}
            </div>
          ) : departments.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No departments configured yet.
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Department Code</th>
                    <th>Department Name</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((d) => (
                    <tr key={d.id}>
                      <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{d.code}</td>
                      <td style={{ fontWeight: '500' }}>{d.name}</td>
                      <td>
                        <span className={`status-badge ${d.isActive ? 'status-resolved' : 'status-archived'}`}>
                          {d.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{new Date(d.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button 
                            onClick={() => openEditModal(d)} 
                            className="btn btn-ghost" 
                            style={{ padding: '8px', color: 'var(--text-secondary)' }}
                            title="Edit Department"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(d.id, d.code)} 
                            className="btn btn-ghost" 
                            style={{ padding: '8px', color: 'var(--color-danger)' }}
                            title="Delete Department"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Add Modal */}
          {modalOpen && (
            <div className="modal-overlay" onClick={() => setModalOpen(false)}>
              <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h3 style={{ fontSize: '20px' }}>Add Department</h3>
                  <button onClick={() => setModalOpen(false)} className="btn btn-ghost" style={{ padding: '4px', borderRadius: '50%' }}>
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

                <form onSubmit={handleCreate}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="code">Department Code</label>
                    <input
                      id="code"
                      type="text"
                      className={`input-field ${validationErrors.code ? 'error' : ''}`}
                      placeholder="e.g. CSE"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.code && <span className="error-text">{validationErrors.code}</span>}
                  </div>

                  <div className="form-group" style={{ marginBottom: '28px' }}>
                    <label className="form-label" htmlFor="name">Department Name</label>
                    <input
                      id="name"
                      type="text"
                      className={`input-field ${validationErrors.name ? 'error' : ''}`}
                      placeholder="e.g. Computer Science and Engineering"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.name && <span className="error-text">{validationErrors.name}</span>}
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary" disabled={submitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? 'Adding...' : 'Add Division'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Modal */}
          {editModalOpen && editingDepartment && (
            <div className="modal-overlay" onClick={() => setEditModalOpen(false)}>
              <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h3 style={{ fontSize: '20px' }}>Edit Department</h3>
                  <button onClick={() => setEditModalOpen(false)} className="btn btn-ghost" style={{ padding: '4px', borderRadius: '50%' }}>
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

                <form onSubmit={handleEdit}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-code">Department Code</label>
                    <input
                      id="edit-code"
                      type="text"
                      className={`input-field ${validationErrors.code ? 'error' : ''}`}
                      placeholder="e.g. CSE"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.code && <span className="error-text">{validationErrors.code}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-name">Department Name</label>
                    <input
                      id="edit-name"
                      type="text"
                      className={`input-field ${validationErrors.name ? 'error' : ''}`}
                      placeholder="e.g. Computer Science and Engineering"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.name && <span className="error-text">{validationErrors.name}</span>}
                  </div>

                  <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '10px', marginBottom: '28px' }}>
                    <input
                      id="edit-isActive"
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      disabled={submitting}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="edit-isActive" style={{ fontSize: '14px', cursor: 'pointer', userSelect: 'none' }}>
                      Active Status (Dropdown availability)
                    </label>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setEditModalOpen(false)} className="btn btn-secondary" disabled={submitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? 'Saving...' : 'Save Changes'}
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

export default AdminDepartments;
