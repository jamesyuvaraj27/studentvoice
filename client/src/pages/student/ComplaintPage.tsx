import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Send, RefreshCw } from 'lucide-react';
import api, { type ApiError } from '../../services/api';

interface Department {
  id: string;
  name: string;
  code: string;
}

export const ComplaintPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Data State
  const [departments, setDepartments] = useState<Department[]>([]);
  const [captcha, setCaptcha] = useState<{ captchaId: string; captchaImage: string } | null>(null);
  
  // Form State
  const [departmentId, setDepartmentId] = useState('');
  const [issueType, setIssueType] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [year, setYear] = useState('');
  const [complaintText, setComplaintText] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  // UI State
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fetchInitialData = async () => {
    try {
      setFetchingData(true);
      const [deptData, captchaData] = await Promise.all([
        api.departments.getAll(),
        api.captcha.generate(),
      ]);
      setDepartments(deptData);
      setCaptcha(captchaData);
    } catch (err) {
      setError('Failed to initialize form. Please reload page.');
    } finally {
      setFetchingData(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const refreshCaptcha = async () => {
    try {
      const data = await api.captcha.generate();
      setCaptcha(data);
      setCaptchaAnswer('');
    } catch (err) {
      console.error('Failed to regenerate CAPTCHA:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationErrors({});

    let hasErrors = false;
    if (!departmentId) {
      setValidationErrors((prev) => ({ ...prev, departmentId: 'Please select a department.' }));
      hasErrors = true;
    }
    if (!year) {
      setValidationErrors((prev) => ({ ...prev, year: 'Please select your student year.' }));
      hasErrors = true;
    }
    if (!issueType) {
      setValidationErrors((prev) => ({ ...prev, issueType: 'Please select an issue category.' }));
      hasErrors = true;
    }
    if (complaintText.length < 50) {
      setValidationErrors((prev) => ({ ...prev, complaintText: `Description must be at least 50 characters (Current: ${complaintText.length}).` }));
      hasErrors = true;
    }
    if (!captchaAnswer) {
      setValidationErrors((prev) => ({ ...prev, captchaAnswer: 'Please solve the CAPTCHA.' }));
      hasErrors = true;
    }

    if (hasErrors) return;

    setLoading(true);

    try {
      await api.complaints.submit({
        departmentId,
        issueType,
        priority,
        year,
        complaintText,
        captchaId: captcha?.captchaId,
        captchaAnswer,
      });

      navigate('/success');
    } catch (err: any) {
      const apiErr = err as ApiError;
      if (apiErr.code === 'VALIDATION_ERROR' && apiErr.details) {
        const errors: Record<string, string> = {};
        apiErr.details.forEach((d) => {
          errors[d.field] = d.message;
        });
        setValidationErrors(errors);
      } else {
        setError(apiErr.message || 'Failed to submit complaint. Please try again.');
        // Refresh CAPTCHA on error as they are single-use
        refreshCaptcha();
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-primary)' }}>
        <div style={{ width: '100%', maxWidth: '600px', padding: '24px' }}>
          <div className="skeleton skeleton-title"></div>
          <div className="skeleton skeleton-text" style={{ height: '80px', marginBottom: '24px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '40px', marginBottom: '16px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '40px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at top left, rgba(99, 102, 241, 0.05), transparent 45%), var(--bg-primary)',
      padding: '40px 24px'
    }}>
      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        {/* Navigation header */}
        <div style={{ marginBottom: '28px', display: 'flex', alignItems: 'center' }}>
          <button onClick={() => navigate('/')} className="btn btn-ghost" style={{ padding: '8px 12px', fontSize: '13px' }}>
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Form Container */}
        <div className="glass-panel" style={{ padding: '36px', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-color)' }}>
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '32px', marginBottom: '8px', fontFamily: 'var(--font-display)', fontWeight: '700' }}>
              File Anonymous Grievance
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              All fields are transmitted securely. No tracking or identity logs are collected.
            </p>
          </div>

          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 'var(--border-radius-sm)',
              color: 'var(--color-danger)',
              fontSize: '14px',
              marginBottom: '28px'
            }}>
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row">
              {/* Department selection */}
              <div className="col col-50">
                <div className="form-group">
                  <label className="form-label" htmlFor="department">Target Department</label>
                  <select
                    id="department"
                    className={`input-field ${validationErrors.departmentId ? 'error' : ''}`}
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    disabled={loading}
                    required
                  >
                    <option value="">Select department...</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                  {validationErrors.departmentId && <span className="error-text">{validationErrors.departmentId}</span>}
                </div>
              </div>

              {/* Priority selection */}
              <div className="col col-50">
                <div className="form-group">
                  <label className="form-label" htmlFor="priority">Estimated Priority</label>
                  <select
                    id="priority"
                    className="input-field"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    disabled={loading}
                  >
                    <option value="LOW">Low (General suggestion)</option>
                    <option value="MEDIUM">Medium (General issue)</option>
                    <option value="HIGH">High (Disruptive issue)</option>
                    <option value="URGENT">Urgent (Immediate attention)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="row">
              {/* Student Year selection */}
              <div className="col col-50">
                <div className="form-group">
                  <label className="form-label" htmlFor="year">Student Year</label>
                  <select
                    id="year"
                    className={`input-field ${validationErrors.year ? 'error' : ''}`}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    disabled={loading}
                    required
                  >
                    <option value="">Select year...</option>
                    <option value="FIRST">1st Year</option>
                    <option value="SECOND">2nd Year</option>
                    <option value="THIRD">3rd Year</option>
                    <option value="FOURTH">4th Year</option>
                  </select>
                  {validationErrors.year && <span className="error-text">{validationErrors.year}</span>}
                </div>
              </div>

              {/* Issue Type */}
              <div className="col col-50">
                <div className="form-group">
                  <label className="form-label" htmlFor="issueType">Issue Category</label>
                  <select
                    id="issueType"
                    className={`input-field ${validationErrors.issueType ? 'error' : ''}`}
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    disabled={loading}
                    required
                  >
                    <option value="">Select category...</option>
                    <option value="FACULTY_BEHAVIOR">Faculty Behavior</option>
                    <option value="UNFAIR_INTERNAL_MARKS">Unfair Internal Marks</option>
                    <option value="ATTENDANCE_ISSUES">Attendance Issues</option>
                    <option value="HARASSMENT">Harassment / Misbehavior</option>
                    <option value="INFRASTRUCTURE_PROBLEMS">Infrastructure Problems</option>
                    <option value="RAGGING">Ragging / Bullying</option>
                    <option value="LAB_ISSUES">Laboratory Issues</option>
                    <option value="HOSTEL_PROBLEMS">Hostel Problems</option>
                    <option value="EXAMINATION_CONCERNS">Examination Concerns</option>
                    <option value="OTHERS">Others</option>
                  </select>
                  {validationErrors.issueType && <span className="error-text">{validationErrors.issueType}</span>}
                </div>
              </div>
            </div>

            {/* Complaint Text */}
            <div className="form-group" style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" htmlFor="complaintText">Complaint Details</label>
                <span style={{ fontSize: '11px', color: complaintText.length < 50 ? 'var(--color-danger)' : 'var(--text-muted)' }}>
                  {complaintText.length}/1000 characters (min 50)
                </span>
              </div>
              <textarea
                id="complaintText"
                className={`input-field ${validationErrors.complaintText ? 'error' : ''}`}
                rows={6}
                maxLength={1000}
                placeholder="Explain your grievance clearly. To maintain complete anonymity, do not include your name, roll number, or other personal identifiers in the text."
                value={complaintText}
                onChange={(e) => setComplaintText(e.target.value)}
                disabled={loading}
                style={{ resize: 'vertical', lineHeight: '1.6' }}
                required
              />
              {validationErrors.complaintText && <span className="error-text">{validationErrors.complaintText}</span>}
            </div>

            {/* Math CAPTCHA Widget */}
            <div className="form-group" style={{ marginBottom: '32px' }}>
              <label className="form-label">Human Verification</label>
              <div className="captcha-container">
                {captcha && (
                  <div className="captcha-image-wrapper" title="Click to refresh CAPTCHA" onClick={refreshCaptcha}>
                    <div dangerouslySetInnerHTML={{ __html: captcha.captchaImage }} style={{ width: '100%', height: '100%' }} />
                    <button type="button" className="captcha-refresh-btn" onClick={(e) => { e.stopPropagation(); refreshCaptcha(); }}>
                      <RefreshCw size={12} />
                    </button>
                  </div>
                )}
                
                <div style={{ flex: 1 }}>
                  <input
                    type="text"
                    className={`input-field ${validationErrors.captchaAnswer ? 'error' : ''}`}
                    placeholder="Solve the expression"
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>
              </div>
              {validationErrors.captchaAnswer && <span className="error-text">{validationErrors.captchaAnswer}</span>}
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Solve the mathematical expression above to verify you are a genuine user.
              </span>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '14px', borderRadius: 'var(--border-radius-sm)', fontSize: '15px' }}
              disabled={loading}
            >
              {loading ? (
                <span>Submitting grievance...</span>
              ) : (
                <>
                  <Send size={16} />
                  <span>Submit Anonymous Complaint</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ComplaintPage;
