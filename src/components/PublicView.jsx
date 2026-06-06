import React, { useState } from 'react';
import apiConfig from '../apiConfig';

function PublicView({ setToken, setRole, log, addToast }) {
  const [regForm, setRegForm] = useState({ name: '', email: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [submittingReg, setSubmittingReg] = useState(false);
  const [submittingLogin, setSubmittingLogin] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmittingReg(true);
    
    // Hardcoding the exact default event ID from the specification document
    const defaultEventId = "660c07e812d34e9ba0cd99ef";

    try {
      const res = await fetch(apiConfig.register, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regForm.name,
          email: regForm.email,
          eventId: defaultEventId,
          eventld: defaultEventId  // Original document fallback support
        })
      });
      const data = await res.json();
      log('POST /api/registrations (Public Registration)', data);
      
      if (data.success) {
        addToast('Registration Success', data.message || 'Successfully registered for Tech Summit 2026!', 'success');
        setRegForm({ name: '', email: '' });
      } else {
        addToast('Registration Error', data.message || 'Registration failed.', 'danger');
      }
    } catch (err) {
      log('POST /api/registrations (Public Registration) Error', { error: err.message });
      addToast('Registration Error', 'An unexpected network error occurred.', 'danger');
    } finally {
      setSubmittingReg(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmittingLogin(true);
    try {
      const res = await fetch(apiConfig.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      log('POST /api/auth/login', data);

      if (data.success && data.token) {
        const assignedRole = loginForm.email.includes('admin') ? 'admin' : 'user';
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', assignedRole);
        setToken(data.token);
        setRole(assignedRole);
        addToast('Access Granted', 'Session successfully authenticated.', 'success');
        
        if (data.isFirstLogin && assignedRole === 'user') {
          addToast('Password Setup Required', 'First login detected! Please update your credentials.', 'warning');
        }
      } else {
        addToast('Auth Denied', data.message || 'Verification rejected.', 'danger');
      }
    } catch (err) {
      log('POST /api/auth/login Error', { error: err.message });
      addToast('Connection Error', 'Authentication server unreachable.', 'danger');
    } finally {
      setSubmittingLogin(false);
    }
  };

  return (
    <div className="section-grid">
      {/* 1. Event Registration Card */}
      <div className="card">
        <h2>🎟️ Quick Registration</h2>
        <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '20px', lineHeight: '1.4' }}>
          Reserve your spot immediately for the upcoming <strong style={{ color: 'white' }}>Tech Summit 2026</strong>. Input your details below to register.
        </p>
        
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Name</label>
            <input 
              className="form-control" 
              type="text" 
              placeholder="e.g. Jane Doe"
              value={regForm.name} 
              onChange={e => setRegForm({...regForm, name: e.target.value})} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input 
              className="form-control" 
              type="email" 
              placeholder="jane@example.com"
              value={regForm.email} 
              onChange={e => setRegForm({...regForm, email: e.target.value})} 
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }} disabled={submittingReg}>
            {submittingReg ? 'Processing...' : 'Submit Registration'}
          </button>
        </form>
      </div>

      {/* 3A. Authentication Gate Card */}
      <div className="card">
        <h2>🔑 Authentication Gate</h2>
        <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '20px', lineHeight: '1.4' }}>
          Registered students and gateway administrators can sign in to view registration lists, customize profiles, and manage active sessions.
        </p>
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email Address</label>
            <input 
              className="form-control" 
              type="email" 
              placeholder="admin@gmail.com"
              value={loginForm.email} 
              onChange={e => setLoginForm({...loginForm, email: e.target.value})} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              className="form-control" 
              type="password" 
              placeholder="••••••••"
              value={loginForm.password} 
              onChange={e => setLoginForm({...loginForm, password: e.target.value})} 
              required 
            />
          </div>
          <button type="submit" className="btn btn-success" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }} disabled={submittingLogin}>
            {submittingLogin ? 'Validating...' : 'Log In'}
          </button>
        </form>
        
        <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.04)', fontSize: '11px', color: 'var(--text-light)', lineHeight: '1.5' }}>
          <strong style={{ color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>Demo Presets:</strong>
          Admin: <span style={{ color: 'white' }}>admin@gmail.com</span> | Password: <span style={{ color: 'white' }}>123456</span>
        </div>
      </div>
    </div>
  );
}

export default PublicView;