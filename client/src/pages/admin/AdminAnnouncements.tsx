import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import PageContainer from '../../components/layout/PageContainer';
import { Plus, Edit2, Trash2, Calendar, User, X, AlertTriangle } from 'lucide-react';
import api, { type ApiError } from '../../services/api';

interface Announcement {
  id: string;
  title: string;
  description: string;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
  createdAt: string;
  creator: {
    username: string;
    role: string;
  };
}

export const AdminAnnouncements: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isActive, setIsActive] = useState(true);
  
  // Validation Errors
  const [formError, setFormError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.announcements.getAll();
      setAnnouncements(data);
    } catch (err) {
      console.error('Failed to load announcements:', err);
      setError('Failed to load announcements list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const openCreateModal = () => {
    setEditingAnnouncement(null);
    setTitle('');
    setDescription('');
    
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    setStartDate(today.toISOString().slice(0, 16));
    setExpiryDate(nextWeek.toISOString().slice(0, 16));
    setIsActive(true);
    setFormError(null);
    setValidationErrors({});
    setModalOpen(true);
  };

  const openEditModal = (a: Announcement) => {
    setEditingAnnouncement(a);
    setTitle(a.title);
    setDescription(a.description);
    setStartDate(new Date(a.startDate).toISOString().slice(0, 16));
    setExpiryDate(new Date(a.expiryDate).toISOString().slice(0, 16));
    setIsActive(a.isActive);
    setFormError(null);
    setValidationErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setValidationErrors({});

    if (new Date(expiryDate) <= new Date(startDate)) {
      setFormError('Expiry date must occur after the start date.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title,
        description,
        startDate: new Date(startDate).toISOString(),
        expiryDate: new Date(expiryDate).toISOString(),
        isActive,
      };

      if (editingAnnouncement) {
        await api.announcements.update(editingAnnouncement.id, payload);
      } else {
        await api.announcements.create(payload);
      }

      setModalOpen(false);
      await fetchAnnouncements();
    } catch (err: any) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'VALIDATION_ERROR' && apiErr.details) {
        const errors: Record<string, string> = {};
        apiErr.details.forEach((d) => {
          errors[d.field] = d.message;
        });
        setValidationErrors(errors);
      } else {
        setFormError(apiErr.message || 'Failed to save announcement.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this announcement?')) {
      return;
    }

    try {
      await api.announcements.delete(id);
      await fetchAnnouncements();
    } catch (err: any) {
      const apiErr = err as ApiError;
      alert(apiErr.message || 'Failed to delete announcement.');
    }
  };

  const isNoticeActive = (a: Announcement) => {
    const now = new Date();
    return a.isActive && new Date(a.startDate) <= now && new Date(a.expiryDate) > now;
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
                Global Announcements
              </h1>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Publish notices and audit HOD-published landing page notices.
              </p>
            </div>
            
            <button onClick={openCreateModal} className="btn btn-primary">
              <Plus size={16} />
              <span>Create Announcement</span>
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

          {/* List Announcements */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton" style={{ height: '200px', borderRadius: 'var(--border-radius-md)' }}></div>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No announcements configured yet. Click "Create Announcement" to publish your first notice.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
              {announcements.map((a) => {
                const active = isNoticeActive(a);
                return (
                  <div key={a.id} className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <span className={`status-badge ${active ? 'status-resolved' : 'status-archived'}`}>
                        {active ? 'Active' : 'Expired'}
                      </span>
                      
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => openEditModal(a)} className="btn btn-ghost" style={{ padding: '6px', color: 'var(--text-secondary)' }} title="Edit announcement">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => handleDelete(a.id)} className="btn btn-ghost" style={{ padding: '6px', color: 'var(--color-danger)' }} title="Delete announcement">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <h3 style={{ fontSize: '18px', marginBottom: '8px', color: 'var(--text-primary)' }}>{a.title}</h3>
                    
                    {/* Creator identity indicator */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      <User size={12} />
                      <span>Author: {a.creator?.username} ({a.creator?.role})</span>
                    </div>

                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', flex: 1, marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {a.description}
                    </p>

                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={12} />
                        <span>Start: {new Date(a.startDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={12} />
                        <span>Expiry: {new Date(a.expiryDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Form Modal */}
          {modalOpen && (
            <div className="modal-overlay" onClick={() => setModalOpen(false)}>
              <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h3 style={{ fontSize: '20px' }}>
                    {editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}
                  </h3>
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

                <form onSubmit={handleSave}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="title">Notice Title</label>
                    <input
                      id="title"
                      type="text"
                      className={`input-field ${validationErrors.title ? 'error' : ''}`}
                      placeholder="e.g. Campus Holiday Notice"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      disabled={submitting}
                      required
                    />
                    {validationErrors.title && <span className="error-text">{validationErrors.title}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="description">Details / Description</label>
                    <textarea
                      id="description"
                      className={`input-field ${validationErrors.description ? 'error' : ''}`}
                      rows={4}
                      placeholder="Detailed notice information..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      disabled={submitting}
                      style={{ resize: 'vertical' }}
                      required
                    />
                    {validationErrors.description && <span className="error-text">{validationErrors.description}</span>}
                  </div>

                  <div className="row">
                    <div className="col col-50">
                      <div className="form-group">
                        <label className="form-label" htmlFor="startDate">Start Date & Time</label>
                        <input
                          id="startDate"
                          type="datetime-local"
                          className={`input-field ${validationErrors.startDate ? 'error' : ''}`}
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          disabled={submitting}
                          required
                        />
                        {validationErrors.startDate && <span className="error-text">{validationErrors.startDate}</span>}
                      </div>
                    </div>

                    <div className="col col-50">
                      <div className="form-group">
                        <label className="form-label" htmlFor="expiryDate">Expiry Date & Time</label>
                        <input
                          id="expiryDate"
                          type="datetime-local"
                          className={`input-field ${validationErrors.expiryDate ? 'error' : ''}`}
                          value={expiryDate}
                          onChange={(e) => setExpiryDate(e.target.value)}
                          disabled={submitting}
                          required
                        />
                        {validationErrors.expiryDate && <span className="error-text">{validationErrors.expiryDate}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '10px', marginBottom: '28px' }}>
                    <input
                      id="isActive"
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      disabled={submitting}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="isActive" style={{ fontSize: '14px', cursor: 'pointer', userSelect: 'none' }}>
                      Publish Immediately (Active)
                    </label>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary" disabled={submitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      {submitting ? 'Saving...' : 'Save Notice'}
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

export default AdminAnnouncements;
