import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Send, RefreshCw, Lock } from 'lucide-react';
import api, { type ApiError } from '../../services/api';
import { CyberGrid3D, Card3DTilt, FloatingBadge3D } from '../../components/three';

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
        refreshCaptcha();
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#070913' }}>
        <div style={{ width: '100%', maxWidth: '600px', padding: '24px', textAlign: 'center' }}>
          <FloatingBadge3D type="shield" size={100} color="#6366f1" />
          <p style={{ color: '#94a3b8', marginTop: '16px' }}>Loading 3D secure grievance environment...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      position: 'relative',
      background: '#070913',
      padding: '40px 24px',
      overflow: 'hidden'
    }}>
      {/* 3D Infinite Cyber Grid */}
      <CyberGrid3D gridColor="#4338ca" />

      <div style={{ maxWidth: '720px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
        {/* Navigation header */}
        <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button 
            onClick={() => navigate('/')} 
            className="btn btn-ghost" 
            style={{ 
              padding: '8px 16px', 
              fontSize: '13px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(10px)',
              color: '#e2e8f0',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 12px', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            <Lock size={12} />
            <span>Zero-Knowledge Channel</span>
          </div>
        </div>

        {/* 3D Tilt Form Container */}
        <Card3DTilt maxTilt={4} glareOpacity={0.12}>
          <div style={{
            padding: '36px 32px',
            borderRadius: '24px',
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(99, 102, 241, 0.15)',
            backdropFilter: 'blur(20px)'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h1 style={{ fontSize: '28px', marginBottom: '6px', fontFamily: 'var(--font-display)', fontWeight: '800', background: 'linear-gradient(135deg, #ffffff, #cbd5e1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  File Anonymous Grievance
                </h1>
                <p style={{ fontSize: '13px', color: '#94a3b8' }}>
                  Directly dispatched to department authority. Encrypted in transit.
                </p>
              </div>
              <FloatingBadge3D type="shield" size={64} color="#6366f1" />
            </div>

            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '10px',
                color: '#f87171',
                fontSize: '13px',
                marginBottom: '24px'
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
                    <label className="form-label" htmlFor="department" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Target Department</label>
                    <select
                      id="department"
                      className={`input-field ${validationErrors.departmentId ? 'error' : ''}`}
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      disabled={loading}
                      style={{ background: 'rgba(7, 9, 19, 0.65)', borderColor: 'rgba(255, 255, 255, 0.12)', color: '#f8fafc' }}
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
                    <label className="form-label" htmlFor="priority" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Estimated Priority</label>
                    <select
                      id="priority"
                      className="input-field"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      disabled={loading}
                      style={{ background: 'rgba(7, 9, 19, 0.65)', borderColor: 'rgba(255, 255, 255, 0.12)', color: '#f8fafc' }}
                    >
                      <option value="LOW">Low (Suggestion / General)</option>
                      <option value="MEDIUM">Medium (Standard issue)</option>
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
                    <label className="form-label" htmlFor="year" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Student Year</label>
                    <select
                      id="year"
                      className={`input-field ${validationErrors.year ? 'error' : ''}`}
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      disabled={loading}
                      style={{ background: 'rgba(7, 9, 19, 0.65)', borderColor: 'rgba(255, 255, 255, 0.12)', color: '#f8fafc' }}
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
                    <label className="form-label" htmlFor="issueType" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Issue Category</label>
                    <select
                      id="issueType"
                      className={`input-field ${validationErrors.issueType ? 'error' : ''}`}
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      disabled={loading}
                      style={{ background: 'rgba(7, 9, 19, 0.65)', borderColor: 'rgba(255, 255, 255, 0.12)', color: '#f8fafc' }}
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
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" htmlFor="complaintText" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Complaint Details</label>
                  <span style={{ fontSize: '11px', color: complaintText.length < 50 ? '#f87171' : '#94a3b8' }}>
                    {complaintText.length}/1000 characters (min 50)
                  </span>
                </div>
                <textarea
                  id="complaintText"
                  className={`input-field ${validationErrors.complaintText ? 'error' : ''}`}
                  rows={5}
                  maxLength={1000}
                  placeholder="Explain your grievance clearly. To maintain complete anonymity, do not include your personal name or roll numbers."
                  value={complaintText}
                  onChange={(e) => setComplaintText(e.target.value)}
                  disabled={loading}
                  style={{ background: 'rgba(7, 9, 19, 0.65)', borderColor: 'rgba(255, 255, 255, 0.12)', color: '#f8fafc', resize: 'vertical', lineHeight: '1.6' }}
                  required
                />
                {validationErrors.complaintText && <span className="error-text">{validationErrors.complaintText}</span>}
              </div>

              {/* Math CAPTCHA Widget */}
              <div className="form-group" style={{ marginBottom: '28px' }}>
                <label className="form-label" style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '13px' }}>Human Verification</label>
                <div className="captcha-container" style={{ background: 'rgba(7, 9, 19, 0.65)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '12px', padding: '10px' }}>
                  {captcha && (
                    <div className="captcha-image-wrapper" title="Click to refresh CAPTCHA" onClick={refreshCaptcha} style={{ background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px' }}>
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
                      placeholder="Solve expression"
                      value={captchaAnswer}
                      onChange={(e) => setCaptchaAnswer(e.target.value)}
                      disabled={loading}
                      style={{ background: 'transparent', borderColor: 'transparent', color: '#f8fafc' }}
                      required
                    />
                  </div>
                </div>
                {validationErrors.captchaAnswer && <span className="error-text">{validationErrors.captchaAnswer}</span>}
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '12px',
                  fontSize: '15px',
                  fontWeight: '700',
                  background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)',
                  border: 'none',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
                disabled={loading}
              >
                {loading ? (
                  <span>Encrypting & Dispatching...</span>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Submit Anonymous Complaint</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </Card3DTilt>
      </div>
    </div>
  );
};

export default ComplaintPage;
