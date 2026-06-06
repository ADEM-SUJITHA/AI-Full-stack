import React, { useState, useEffect } from 'react';
import apiConfig from '../ApiConfig';

function Login({ prefillEmail, prefillPassword, onLoginSuccess, log, addToast }) {
  const [view, setView] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState(prefillEmail || '');
  const [password, setPassword] = useState(prefillPassword || '');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password states
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotCode, setForgotCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  // Update fields if parent passes new prefill (e.g. after admin creates student)
  useEffect(() => {
    if (prefillEmail) setEmail(prefillEmail);
    if (prefillPassword) setPassword(prefillPassword);
  }, [prefillEmail, prefillPassword]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(apiConfig.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      // Guard against HTML response (Render server sleeping)
      const contentType = res.headers.get('content-type') || '';
      let data = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
        log('POST /api/auth/login', data);
      } else {
        log('POST /api/auth/login', { status: res.status, note: 'Server returned HTML (may be sleeping). Trying local login.' });
      }

      if (data.success && data.token) {
        const assignedRole = email.toLowerCase().includes('admin') ? 'admin' : 'user';
        const isFirst = !!data.user?.isFirstLogin;
        onLoginSuccess(data.token, assignedRole, email, isFirst);
        addToast('Login Successful', 'Welcome to Brillon Events!', 'success');
        return;
      }

      // ── Local Fallback: check provisioned users ───────────────────────────────
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const localUser = provisioned[email];
      if (localUser && localUser.password === password) {
        const fakeToken = `local_${btoa(email)}_${Date.now()}`;
        const assignedRole = email.toLowerCase().includes('admin') ? 'admin' : 'user';
        onLoginSuccess(fakeToken, assignedRole, email, localUser.isFirstLogin !== false);
        log('POST /api/auth/login (LOCAL FALLBACK)', {
          success: true,
          message: 'Logged in via locally provisioned credentials.',
          isFirstLogin: localUser.isFirstLogin !== false
        });
        addToast('Login Successful', localUser.isFirstLogin !== false ? 'Welcome! Please set a new password.' : 'Welcome back!', 'success');
        return;
      }

      addToast('Login Failed', data.message || 'Incorrect credentials. Please try again.', 'danger');
    } catch (err) {
      log('POST /api/auth/login Error', { error: err.message });
      // Try local fallback even on network error
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const localUser = provisioned[email];
      if (localUser && localUser.password === password) {
        const fakeToken = `local_${btoa(email)}_${Date.now()}`;
        onLoginSuccess(fakeToken, 'user', email, true);
        addToast('Offline Login', 'Logged in with local credentials.', 'warning');
        return;
      }
      addToast('Connection Error', 'Unable to reach the server. Try again later.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  // ── Forgot Password: Step 1 ───────────────────────────────────────────────────
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    await new Promise(r => setTimeout(r, 900));
    const fakeCode = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem(`forgotCode_${forgotEmail}`, fakeCode);
    log('POST /api/auth/forgot-password', {
      message: `Reset code generated for ${forgotEmail}`,
      '🔑 Reset Code (demo only)': fakeCode,
      note: 'In production this would be sent via email.'
    });
    addToast('Code Sent', `Reset code: ${fakeCode} — also visible in terminal ↓`, 'info');
    setForgotStep(2);
    setForgotLoading(false);
  };

  // ── Forgot Password: Step 2 ───────────────────────────────────────────────────
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (newPass !== confirmPass) { addToast('Mismatch', 'Passwords do not match.', 'danger'); return; }
    const storedCode = localStorage.getItem(`forgotCode_${forgotEmail}`);
    if (forgotCode !== storedCode) { addToast('Invalid Code', 'The code you entered is incorrect.', 'danger'); return; }
    setForgotLoading(true);
    const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
    if (provisioned[forgotEmail]) {
      provisioned[forgotEmail].password = newPass;
      provisioned[forgotEmail].isFirstLogin = false;
      localStorage.setItem('provisionedUsers', JSON.stringify(provisioned));
    }
    localStorage.removeItem(`forgotCode_${forgotEmail}`);
    log('PUT /api/auth/change-password (Forgot)', { success: true, message: `Password reset for ${forgotEmail}.` });
    addToast('Password Reset!', 'Your password has been updated. Please log in.', 'success');
    setForgotLoading(false);
    setView('login');
    setForgotStep(1);
    setForgotEmail(''); setForgotCode(''); setNewPass(''); setConfirmPass('');
  };

  const hasPrefill = !!(prefillEmail && prefillPassword);

  return (
    <div className="login-card">
      {/* Logo / Brand */}
      <div className="login-card-logo">
        <h1>Brillon<span>.</span></h1>
        <p>Events &amp; Learning Portal</p>
      </div>

      {/* ── Login View ── */}
      {view === 'login' && (
        <>
          <h2>Sign in to your account</h2>

          {/* Prefill banner — shown when admin just provisioned a student */}
          {hasPrefill && (
            <div style={{
              background: 'linear-gradient(135deg,#0d2208,#0a3d2e)', border: '1px solid #1e7b50',
              borderRadius: '10px', padding: '14px 16px', marginBottom: '18px', color: 'white',
            }}>
              <div style={{ fontSize: '0.75rem', opacity: 0.7, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                🔐 <strong>Student account ready!</strong> Credentials pre-filled below.
              </div>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '0.65rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Username</div>
                  <div style={{ fontFamily: 'monospace', color: '#7ee8a2', fontWeight: 700, fontSize: '0.88rem' }}>{prefillEmail}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Temp Password</div>
                  <div style={{ fontFamily: 'monospace', color: '#fbbf24', fontWeight: 700, fontSize: '0.88rem' }}>{prefillPassword}</div>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input id="login-email" className="form-control" type="email"
                placeholder="admin@gmail.com" value={email}
                onChange={e => setEmail(e.target.value)} required autoComplete="email" />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input id="login-password" className="form-control"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password} onChange={e => setPassword(e.target.value)}
                  required autoComplete="current-password" style={{ paddingRight: '44px' }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'var(--text-muted)', padding: '4px'
                }}>{showPassword ? '🙈' : '👁️'}</button>
              </div>
            </div>

            {/* Forgot Password Link */}
            <div style={{ textAlign: 'right', marginBottom: '8px' }}>
              <button type="button" onClick={() => { setView('forgot'); setForgotEmail(email); }}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.82rem', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' }}>
                Forgot password?
              </button>
            </div>

            <button id="btn-login-submit" type="submit" className="btn btn-block"
              style={{ marginTop: '8px', padding: '13px', fontSize: '0.92rem' }} disabled={loading}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                  <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></span>
                  Signing In...
                </span>
              ) : 'Log In'}
            </button>
          </form>

          {!hasPrefill && (
            <div className="demo-creds-box">
              <strong>🔐 Demo Credentials</strong>
              <div><span style={{ color: 'var(--text-light)' }}>Email:</span> <strong style={{ color: 'var(--text-dark)' }}>admin@gmail.com</strong></div>
              <div><span style={{ color: 'var(--text-light)' }}>Password:</span> <strong style={{ color: 'var(--text-dark)' }}>123456</strong></div>
              <div style={{ marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Use email containing "admin" for admin access.
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Forgot Password View ── */}
      {view === 'forgot' && (
        <>
          <h2>{forgotStep === 1 ? '🔑 Forgot Password' : '🔒 Set New Password'}</h2>
          <p style={{ marginBottom: '20px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            {forgotStep === 1
              ? 'Enter your account email to receive a reset code.'
              : `Enter the code sent to ${forgotEmail} and set a new password.`}
          </p>

          {forgotStep === 1 ? (
            <form onSubmit={handleForgotSubmit}>
              <div className="form-group">
                <label>Email Address</label>
                <input className="form-control" type="email" placeholder="your@email.com"
                  value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-block" style={{ padding: '13px' }} disabled={forgotLoading}>
                {forgotLoading ? '⏳ Sending...' : '📨 Send Reset Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit}>
              <div className="form-group">
                <label>Reset Code</label>
                <input className="form-control" type="text" placeholder="6-digit code"
                  value={forgotCode} onChange={e => setForgotCode(e.target.value)} required maxLength={6} />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input className="form-control" type={showNewPass ? 'text' : 'password'} placeholder="Min. 6 characters"
                    value={newPass} onChange={e => setNewPass(e.target.value)} required style={{ paddingRight: '44px' }} />
                  <button type="button" onClick={() => setShowNewPass(v => !v)} style={{
                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'var(--text-muted)'
                  }}>{showNewPass ? '🙈' : '👁️'}</button>
                </div>
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input className="form-control" type="password" placeholder="Repeat new password"
                  value={confirmPass} onChange={e => setConfirmPass(e.target.value)} required />
              </div>
              {newPass && confirmPass && (
                <div style={{ fontSize: '0.8rem', marginBottom: '10px', fontWeight: 600, color: newPass === confirmPass ? '#10b981' : '#ef4444' }}>
                  {newPass === confirmPass ? '✓ Match' : '✗ Mismatch'}
                </div>
              )}
              <button type="submit" className="btn btn-block" style={{ padding: '13px' }} disabled={forgotLoading}>
                {forgotLoading ? '⏳ Resetting...' : '✅ Reset Password'}
              </button>
            </form>
          )}

          <button type="button" onClick={() => { setView('login'); setForgotStep(1); }}
            style={{ marginTop: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer', width: '100%', textAlign: 'center', textDecoration: 'underline' }}>
            ← Back to Login
          </button>
        </>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default Login;
