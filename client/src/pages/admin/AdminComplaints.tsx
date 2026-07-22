import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import Header from '../../components/layout/Header';
import PageContainer from '../../components/layout/PageContainer';
import { 
  Eye, 
  Search, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  X,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import api, { type ApiError } from '../../services/api';
import { Status, Priority, IssueType, StudentYear, StudentYearLabels } from '../../types/complaint';

interface Department {
  id: string;
  name: string;
  code: string;
}

interface Complaint {
  id: string;
  issueType: IssueType;
  priority: Priority;
  status: Status;
  year: StudentYear;
  complaintText: string;
  createdAt: string;
  department: {
    name: string;
    code: string;
  };
}

export const AdminComplaints: React.FC = () => {
  // Query Filters State
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Data State
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [meta, setMeta] = useState<any>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  // UI State
  const [loading, setLoading] = useState(true);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Detail Modal State
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  const fetchInitialData = async () => {
    try {
      const depts = await api.departments.getAll();
      setDepartments(depts);
    } catch (err) {
      console.error('Failed to load departments:', err);
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);

      const queryParams: any = {
        page: currentPage.toString(),
        limit: '10',
        sortBy,
        sortOrder,
      };

      if (statusFilter) queryParams.status = statusFilter;
      if (priorityFilter) queryParams.priority = priorityFilter;
      if (categoryFilter) queryParams.issueType = categoryFilter;
      if (deptFilter) queryParams.departmentId = deptFilter;
      if (yearFilter) queryParams.year = yearFilter;
      if (searchFilter) queryParams.search = searchFilter;
      if (startDate) queryParams.startDate = new Date(startDate).toISOString();
      if (endDate) queryParams.endDate = new Date(endDate).toISOString();

      const result = await api.complaints.getAdmin(queryParams);
      setComplaints(result?.data || []);
      setMeta(result?.meta || { page: 1, limit: 10, total: 0, totalPages: 0 });
      setSelectedIds({});
    } catch (err: any) {
      console.error('Failed to load complaints:', err);
      setError('Failed to retrieve complaints data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [currentPage, statusFilter, priorityFilter, categoryFilter, deptFilter, yearFilter, sortBy, sortOrder, startDate, endDate]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchComplaints();
  };

  const handleExport = async () => {
    try {
      const queryParams: any = {};
      if (statusFilter) queryParams.status = statusFilter;
      if (priorityFilter) queryParams.priority = priorityFilter;
      if (categoryFilter) queryParams.issueType = categoryFilter;
      if (deptFilter) queryParams.departmentId = deptFilter;
      if (yearFilter) queryParams.year = yearFilter;
      if (searchFilter) queryParams.search = searchFilter;
      if (startDate) queryParams.startDate = new Date(startDate).toISOString();
      if (endDate) queryParams.endDate = new Date(endDate).toISOString();
      
      await api.complaints.exportAdmin(queryParams);
    } catch (err) {
      alert('Failed to export data to Excel.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('WARNING: Are you sure you want to permanently delete this complaint from the database? This action is irreversible.')) {
      return;
    }

    setSubmittingAction(true);
    try {
      await api.complaints.delete(id);
      
      if (selectedComplaint && selectedComplaint.id === id) {
        setSelectedComplaint(null);
      }
      
      await fetchComplaints();
    } catch (err: any) {
      const apiErr = err as ApiError;
      alert(apiErr.message || 'Failed to delete complaint.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleBulkDelete = async () => {
    const ids = Object.keys(selectedIds).filter(id => selectedIds[id]);
    if (ids.length === 0) return;

    if (!window.confirm(`WARNING: Are you sure you want to permanently delete the ${ids.length} selected complaints? This action is irreversible.`)) {
      return;
    }

    setSubmittingAction(true);
    try {
      await api.complaints.bulkDelete(ids);
      setSelectedIds({});
      await fetchComplaints();
    } catch (err: any) {
      const apiErr = err as ApiError;
      alert(apiErr.message || 'Failed to bulk delete complaints.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const getPriorityBadgeClass = (priority: Priority) => {
    switch (priority) {
      case Priority.LOW: return 'badge-low';
      case Priority.MEDIUM: return 'badge-medium';
      case Priority.HIGH: return 'badge-high';
      case Priority.URGENT: return 'badge-urgent';
      default: return '';
    }
  };

  const getStatusBadgeClass = (status: Status) => {
    switch (status) {
      case Status.NEW: return 'status-new';
      case Status.UNDER_REVIEW: return 'status-review';
      case Status.ASSIGNED: return 'status-assigned';
      case Status.RESOLVED: return 'status-resolved';
      case Status.ARCHIVED: return 'status-archived';
      default: return '';
    }
  };

  const getIssueLabel = (val: IssueType) => {
    return val.replace(/_/g, ' ');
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
                All Complaints
              </h1>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Inspect and permanently purge grievance log records.
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              {Object.keys(selectedIds).filter(id => selectedIds[id]).length > 0 && (
                <button onClick={handleBulkDelete} className="btn btn-danger" disabled={submittingAction}>
                  <Trash2 size={16} />
                  <span>Delete Selected ({Object.keys(selectedIds).filter(id => selectedIds[id]).length})</span>
                </button>
              )}
              <button onClick={handleExport} className="btn btn-secondary" disabled={loading || !complaints || complaints.length === 0}>
                <Download size={16} />
                <span>Export All to Excel</span>
              </button>
            </div>
          </div>

          {/* Compound Filter Panel */}
          <div className="card glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                {/* Search query */}
                <div style={{ flex: 1, position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '12px', color: 'var(--text-muted)' }}>
                    <Search size={16} />
                  </span>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Search by keywords..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    style={{ paddingLeft: '44px' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '0 24px' }}>
                  Search
                </button>
              </div>

              {/* Advanced filter dropdowns */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <div style={{ flex: 1, minWidth: '130px' }}>
                  <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Department</label>
                  <select className="input-field" value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setCurrentPage(1); }} style={{ padding: '8px 12px', fontSize: '13px' }}>
                    <option value="">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.code}</option>
                    ))}
                  </select>
                </div>

                <div style={{ flex: 1, minWidth: '130px' }}>
                  <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Year</label>
                  <select className="input-field" value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); setCurrentPage(1); }} style={{ padding: '8px 12px', fontSize: '13px' }}>
                    <option value="">All Years</option>
                    <option value="FIRST">1st Year</option>
                    <option value="SECOND">2nd Year</option>
                    <option value="THIRD">3rd Year</option>
                    <option value="FOURTH">4th Year</option>
                  </select>
                </div>

                <div style={{ flex: 1, minWidth: '130px' }}>
                  <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Status</label>
                  <select className="input-field" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} style={{ padding: '8px 12px', fontSize: '13px' }}>
                    <option value="">All Statuses</option>
                    <option value="NEW">New</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div style={{ flex: 1, minWidth: '130px' }}>
                  <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Priority</label>
                  <select className="input-field" value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }} style={{ padding: '8px 12px', fontSize: '13px' }}>
                    <option value="">All Priorities</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                <div style={{ flex: 1, minWidth: '150px' }}>
                  <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Category</label>
                  <select className="input-field" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }} style={{ padding: '8px 12px', fontSize: '13px' }}>
                    <option value="">All Categories</option>
                    <option value="FACULTY_BEHAVIOR">Faculty Behavior</option>
                    <option value="UNFAIR_INTERNAL_MARKS">Unfair Internal Marks</option>
                    <option value="ATTENDANCE_ISSUES">Attendance Issues</option>
                    <option value="HARASSMENT">Harassment</option>
                    <option value="INFRASTRUCTURE_PROBLEMS">Infrastructure</option>
                    <option value="RAGGING">Ragging</option>
                    <option value="LAB_ISSUES">Laboratory Issues</option>
                    <option value="HOSTEL_PROBLEMS">Hostel Problems</option>
                    <option value="EXAMINATION_CONCERNS">Examination Concerns</option>
                    <option value="OTHERS">Others</option>
                  </select>
                </div>

                <div style={{ flex: 1, minWidth: '130px' }}>
                  <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>Start Date</label>
                  <input type="date" className="input-field" value={startDate} onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }} style={{ padding: '8px 12px', fontSize: '13px' }} />
                </div>

                <div style={{ flex: 1, minWidth: '130px' }}>
                  <label className="form-label" style={{ fontSize: '11px', marginBottom: '6px' }}>End Date</label>
                  <input type="date" className="input-field" value={endDate} onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }} style={{ padding: '8px 12px', fontSize: '13px' }} />
                </div>
              </div>
            </form>
          </div>

          {/* Table Area */}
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

          {loading ? (
            <div className="table-container" style={{ border: 'none' }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton" style={{ height: '52px', marginBottom: '8px', borderRadius: '4px' }}></div>
              ))}
            </div>
          ) : (!complaints || complaints.length === 0) ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No complaints found matching current filters.
            </div>
          ) : (
            <>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: '48px', paddingRight: '0' }}>
                        <input 
                          type="checkbox"
                          checked={(complaints || []).length > 0 && (complaints || []).every(c => !!selectedIds[c.id])}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            const nextSelected = { ...selectedIds };
                            (complaints || []).forEach(c => {
                              nextSelected[c.id] = checked;
                            });
                            setSelectedIds(nextSelected);
                          }}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                      </th>
                      <th style={{ cursor: 'pointer' }} onClick={() => { setSortBy('createdAt'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}>
                        Date Submited {sortBy === 'createdAt' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </th>
                      <th>Dept</th>
                      <th>Year</th>
                      <th>Category</th>
                      <th style={{ cursor: 'pointer' }} onClick={() => { setSortBy('priority'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}>
                        Priority {sortBy === 'priority' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </th>
                      <th style={{ cursor: 'pointer' }} onClick={() => { setSortBy('status'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}>
                        Status {sortBy === 'status' && (sortOrder === 'asc' ? '▲' : '▼')}
                      </th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(complaints || []).map((c) => (
                      <tr key={c.id}>
                        <td style={{ paddingRight: '0' }}>
                          <input 
                            type="checkbox"
                            checked={!!selectedIds[c.id]}
                            onChange={(e) => {
                              setSelectedIds(prev => ({
                                ...prev,
                                [c.id]: e.target.checked
                              }));
                            }}
                            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                        </td>
                        <td>{new Date(c.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                        <td style={{ fontWeight: '600' }}>{c.department?.code}</td>
                        <td style={{ fontWeight: '500' }}>{StudentYearLabels[c.year] || c.year}</td>
                        <td style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{getIssueLabel(c.issueType)}</td>
                        <td>
                          <span className={`badge ${getPriorityBadgeClass(c.priority)}`}>
                            {c.priority.toLowerCase()}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${getStatusBadgeClass(c.status)}`}>
                            {c.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button onClick={() => setSelectedComplaint(c)} className="btn btn-ghost" style={{ padding: '8px' }} title="View details">
                              <Eye size={16} />
                            </button>
                            
                            <button 
                              onClick={() => handleDelete(c.id)} 
                              className="btn btn-ghost" 
                              style={{ padding: '8px', color: 'var(--color-danger)' }}
                              title="Delete permanently"
                              disabled={submittingAction}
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

              {/* Pagination controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Showing complaints {meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0} to {Math.min(meta.total, meta.page * meta.limit)} of {meta.total}
                </span>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => setCurrentPage(currentPage - 1)} 
                    className="btn btn-secondary" 
                    style={{ padding: '8px' }}
                    disabled={currentPage === 1 || loading}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    onClick={() => setCurrentPage(currentPage + 1)} 
                    className="btn btn-secondary" 
                    style={{ padding: '8px' }}
                    disabled={currentPage === meta.totalPages || meta.totalPages === 0 || loading}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Details Modal */}
          {selectedComplaint && (
            <div className="modal-overlay" onClick={() => setSelectedComplaint(null)}>
              <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <h3 style={{ fontSize: '20px' }}>Grievance Details</h3>
                  <button onClick={() => setSelectedComplaint(null)} className="btn btn-ghost" style={{ padding: '4px', borderRadius: '50%' }}>
                    <X size={20} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                  <div>
                    <span className="form-label" style={{ fontSize: '10px' }}>Department</span>
                    <div style={{ fontWeight: '600', marginTop: '4px' }}>{selectedComplaint.department?.name} ({selectedComplaint.department?.code})</div>
                  </div>
                  <div>
                    <span className="form-label" style={{ fontSize: '10px' }}>Student Year</span>
                    <div style={{ fontWeight: '600', marginTop: '4px' }}>{StudentYearLabels[selectedComplaint.year] || selectedComplaint.year}</div>
                  </div>
                  <div>
                    <span className="form-label" style={{ fontSize: '10px' }}>Category</span>
                    <div style={{ fontWeight: '600', marginTop: '4px' }}>{getIssueLabel(selectedComplaint.issueType)}</div>
                  </div>
                  <div>
                    <span className="form-label" style={{ fontSize: '10px' }}>Priority</span>
                    <div style={{ marginTop: '4px' }}>
                      <span className={`badge ${getPriorityBadgeClass(selectedComplaint.priority)}`}>
                        {selectedComplaint.priority.toLowerCase()}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="form-label" style={{ fontSize: '10px' }}>Status</span>
                    <div style={{ marginTop: '4px' }}>
                      <span className={`status-badge ${getStatusBadgeClass(selectedComplaint.status)}`}>
                        {selectedComplaint.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="form-label" style={{ fontSize: '10px' }}>Date Logged</span>
                    <div style={{ fontWeight: '500', marginTop: '4px', color: 'var(--text-secondary)' }}>
                      {new Date(selectedComplaint.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '32px' }}>
                  <label className="form-label">Full Complaint Description</label>
                  <div style={{
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-sm)',
                    padding: '20px',
                    fontSize: '14px',
                    lineHeight: '1.7',
                    color: 'var(--text-primary)',
                    whiteSpace: 'pre-wrap',
                    maxHeight: '280px',
                    overflowY: 'auto'
                  }}>
                    {selectedComplaint.complaintText}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button onClick={() => setSelectedComplaint(null)} className="btn btn-secondary">
                    Close
                  </button>
                  
                  <button 
                    onClick={() => handleDelete(selectedComplaint.id)} 
                    className="btn btn-danger"
                    disabled={submittingAction}
                  >
                    <Trash2 size={14} style={{ marginRight: '4px' }} />
                    <span>Delete Permanently</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </PageContainer>
      </div>
    </div>
  );
};

export default AdminComplaints;
