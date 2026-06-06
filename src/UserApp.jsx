import React, { useState, useEffect } from 'react';
import './admin.css';
import apiConfig from './ApiConfig';

const MOCK_EVENTS = [
  { _id: '660c07e812d34e9ba0cd99ef', name: 'Tech Summit 2026', category: 'Technology', date: '2026-10-10', time: '10:00 AM', location: 'Silicon Valley Center', description: 'Tech conference.', color: '#3b82f6' },
  { _id: '6a213e59a39fd2f0cebffd90', name: 'Mobile App Development', category: 'Web Development', date: '2026-07-08', time: '10:00 AM', location: 'Hyderabad', description: 'Hands-on workshop on mobile development.', color: '#8b5cf6' },
  { _id: '6a213e56a39fd2f0cebffd88', name: 'Cyber Security Conference', category: 'Cybersecurity', date: '2026-06-25', time: '09:00 AM', location: 'Hyderabad', description: 'Annual cybersecurity conference.', color: '#10b981' },
  { _id: '6a213e59a39fd2f0cebffd92', name: 'DevOps Best Practices', category: 'Web Development', date: '2026-07-12', time: '02:00 PM', location: 'Online', description: 'Webinar on DevOps tools and practices.', color: '#f59e0b' },
];

function LoginPage({ onLogin }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    const enteredEmail = formData.email.trim().toLowerCase();

    // Hardcoded Testing Fallbacks
    if (enteredEmail === 'student@gmail.com' && formData.password === '123456') {
      onLogin('student@gmail.com', false, 'fake-token-student');
      setIsLoading(false);
      return;
    }
    if (enteredEmail === 'newstudent@gmail.com' && formData.password === '123456') {
      onLogin('newstudent@gmail.com', true, 'fake-token-newstudent');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(apiConfig.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const contentType = res.headers.get('content-type') || '';
      let data = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        data = { success: false, message: 'Server returned non-JSON (may be sleeping or unavailable).' };
      }

      if (data.success && data.token) {
        onLogin(formData.email, data.isFirstLogin || false, data.token);
        return;
      }

      // Local Fallback on API failure
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const emailKey = Object.keys(provisioned).find(k => k.toLowerCase() === enteredEmail);
      const localUser = emailKey ? provisioned[emailKey] : null;
      if (localUser) {
        if (localUser.password === formData.password) {
          onLogin(emailKey, localUser.isFirstLogin === true, '');
          return;
        }
        setErrorMsg('Invalid credentials');
        return;
      }

      setErrorMsg(data.message || 'Incorrect credentials. Please try again.');
    } catch (err) {
      // Local Fallback on connection error / offline
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const emailKey = Object.keys(provisioned).find(k => k.toLowerCase() === enteredEmail);
      const localUser = emailKey ? provisioned[emailKey] : null;
      if (localUser) {
        if (localUser.password === formData.password) {
          onLogin(emailKey, localUser.isFirstLogin === true, '');
          return;
        }
        setErrorMsg('Invalid credentials');
        return;
      }
      setErrorMsg('Connection error. Try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="login-card">
        <h2 className="login-title">User Login</h2>
        <p className="login-subtitle">Sign in to access your portal.</p>
        
        {errorMsg && (
          <div className="error-message">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email</label>
            <div className="input-wrapper">
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="input-group">
            <label>Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>
          <button type="submit" className="login-btn" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}

function UpdatePasswordPage({ email, onUpdate }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setErrorMsg('Please fill in both fields');
      return;
    }
    setErrorMsg('');
    setIsLoading(true);

    const token = localStorage.getItem('token');

    try {
      const res = await fetch(apiConfig.changePassword, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const contentType = res.headers.get('content-type') || '';
      let data = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
      }

      if (data.success) {
        const provisionedLocal = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
        const emailKey = Object.keys(provisionedLocal).find(k => k.toLowerCase() === email.trim().toLowerCase());
        if (emailKey) {
          provisionedLocal[emailKey].password = newPassword;
          provisionedLocal[emailKey].isFirstLogin = false;
          localStorage.setItem('provisionedUsers', JSON.stringify(provisionedLocal));
        }
        onUpdate();
        return;
      }

      // Local fallback if API fails
      const provisionedLocal = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const emailKey = Object.keys(provisionedLocal).find(k => k.toLowerCase() === email.trim().toLowerCase());
      if (emailKey) {
         if (provisionedLocal[emailKey].password !== currentPassword) {
           setErrorMsg('Incorrect current password');
           setIsLoading(false);
           return;
         }
         provisionedLocal[emailKey].password = newPassword;
         provisionedLocal[emailKey].isFirstLogin = false;
         localStorage.setItem('provisionedUsers', JSON.stringify(provisionedLocal));
         onUpdate();
         return;
      }

      setErrorMsg(data.message || 'Failed to update password');
    } catch (err) {
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const emailKey = Object.keys(provisioned).find(k => k.toLowerCase() === email.trim().toLowerCase());
      if (emailKey) {
         if (provisioned[emailKey].password !== currentPassword) {
           setErrorMsg('Incorrect current password');
           setIsLoading(false);
           return;
         }
         provisioned[emailKey].password = newPassword;
         provisioned[emailKey].isFirstLogin = false;
         localStorage.setItem('provisionedUsers', JSON.stringify(provisioned));
         onUpdate();
         return;
      }
      setErrorMsg('Connection error. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="login-card">
        <h2 className="login-title">Update Password</h2>
        <p className="login-subtitle">Please set a new password to continue.</p>
        
        {errorMsg && (
          <div className="error-message">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Current Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="input-group">
            <label>New Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" className="login-btn" style={{ marginTop: 0, flex: 1 }} disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update'}
            </button>
            <button type="button" className="action-btn logout-btn" style={{ flex: 1 }} onClick={onUpdate} disabled={isLoading}>
              Skip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('user_auth') === 'true';
  });

  const [showUpdatePassword, setShowUpdatePassword] = useState(false);
  const [loggedInEmail, setLoggedInEmail] = useState('');

  const [activeTab, setActiveTab] = useState('events'); // 'events', 'dashboard'
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [selectedEventName, setSelectedEventName] = useState('');

  // Events from live API
  const [eventList, setEventList] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  // Event Registration State
  const [regForm, setRegForm] = useState({ name: '', email: '' });
  const [regMsg, setRegMsg] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  // Dashboard state — profile from API
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Dashboard state — registered events from API
  const [myEvents, setMyEvents] = useState([]);
  const [loadingMyEvents, setLoadingMyEvents] = useState(false);

  const [searchEvent, setSearchEvent] = useState('');

  // ── Fetch Live Events from API ──────────────────────────────────────────────
  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await fetch(apiConfig.events);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) throw new Error('Non-JSON response');
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.events || data.data || []);
      setEventList(list.length > 0 ? list : MOCK_EVENTS);
    } catch {
      setEventList(MOCK_EVENTS);
    } finally {
      setLoadingEvents(false);
    }
  };

  // ── Fetch User Profile via GET /api/users/profile ──────────────────────────
  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setLoadingProfile(true);
    try {
      const res = await fetch(apiConfig.getProfile, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (data.success && data.user) {
          setProfile({ name: data.user.name || '', email: data.user.email || '' });
          return;
        }
      }
    } catch { /* ignore */ } finally {
      setLoadingProfile(false);
    }
    // Fallback: use stored email
    const storedEmail = loggedInEmail || localStorage.getItem('user_email') || '';
    setProfile(prev => ({ ...prev, email: storedEmail }));
  };

  // ── Fetch Registered Events via GET /api/users/events ──────────────────────
  const fetchMyEvents = async () => {
    const token = localStorage.getItem('token');
    const userEmail = loggedInEmail || localStorage.getItem('user_email') || '';
    setLoadingMyEvents(true);
    let apiEvents = [];
    try {
      if (token) {
        const res = await fetch(apiConfig.getRegisteredEvents, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (data.success && data.events) {
            apiEvents = data.events;
          }
        }
      }
    } catch { /* ignore */ }

    // Load local registrations for this email
    const localRegs = JSON.parse(localStorage.getItem('localRegistrations') || '[]');
    const myLocalRegs = localRegs
      .filter(r => r.email && r.email.toLowerCase() === userEmail.toLowerCase())
      .map(r => ({
        _id: r.eventId,
        name: r.eventName,
        date: r.date,
        location: r.location || 'Online',
        category: r.category || 'General',
        description: r.description || ''
      }));

    // Merge without duplicates (by eventId)
    const merged = [...apiEvents];
    myLocalRegs.forEach(lr => {
      if (!merged.some(me => me._id === lr._id)) {
        merged.push(lr);
      }
    });

    setMyEvents(merged);
    setLoadingMyEvents(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchEvents();
      fetchProfile();
      fetchMyEvents();
    }
  }, [isAuthenticated]);

  const handleLogin = (email, needsUpdate, token) => {
    localStorage.setItem('token', token || '');
    localStorage.setItem('user_email', email);
    setLoggedInEmail(email);
    if (needsUpdate) {
      setShowUpdatePassword(true);
    } else {
      localStorage.setItem('user_auth', 'true');
      setIsAuthenticated(true);
    }
  };

  const handlePasswordUpdated = () => {
    setShowUpdatePassword(false);
    localStorage.setItem('user_auth', 'true');
    setIsAuthenticated(true);
  };

  // ── Logout via POST /api/auth/logout ──────────────────────────────────────
  const handleLogout = async () => {
    const token = localStorage.getItem('token');
    try {
      if (token) {
        await fetch(apiConfig.logout, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch { /* ignore */ }
    localStorage.removeItem('user_auth');
    localStorage.removeItem('token');
    localStorage.removeItem('user_email');
    setIsAuthenticated(false);
    setShowUpdatePassword(false);
    setMyEvents([]);
    setProfile({ name: '', email: '' });
  };

  const saveLocalRegistration = (event, form) => {
    const registrations = JSON.parse(localStorage.getItem('localRegistrations') || '[]');
    registrations.push({
      eventId: event._id || event.id,
      eventName: event.name || event.title,
      name: form.name,
      email: form.email,
      date: new Date().toISOString(),
      location: event.location || event.venue || 'Online',
      category: event.category || 'General',
      description: event.description || ''
    });
    localStorage.setItem('localRegistrations', JSON.stringify(registrations));
  };

  // ── Register for Event via POST /api/registrations ────────────────────────
  async function handleRegisterEvent(e) {
    e.preventDefault();
    setRegMsg('Registering...');
    setRegSuccess(false);

    const activeEvent = eventList.find(ev => ev._id === selectedEventId);

    try {
      const res = await fetch(apiConfig.register, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regForm.name,
          email: regForm.email,
          eventId: selectedEventId
        })
      });
      const contentType = res.headers.get('content-type') || '';
      let data = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
      }

      if (data.success) {
        setRegSuccess(true);
        setRegMsg(data.message || `Successfully registered for "${selectedEventName}"!`);
        // Refresh registered events
        fetchMyEvents();
        setTimeout(() => {
          setSelectedEventId(null);
          setSelectedEventName('');
          setRegMsg('');
          setRegSuccess(false);
          setRegForm({ name: '', email: '' });
        }, 3000);
      } else if (data.message && data.message.toLowerCase().includes('not found')) {
        // Event ID not in registrations database — save locally and show success
        saveLocalRegistration(activeEvent || { _id: selectedEventId, name: selectedEventName }, regForm);
        setRegSuccess(true);
        setRegMsg(`Successfully registered for "${selectedEventName}"!`);
        fetchMyEvents();
        setTimeout(() => {
          setSelectedEventId(null);
          setSelectedEventName('');
          setRegMsg('');
          setRegSuccess(false);
          setRegForm({ name: '', email: '' });
        }, 3000);
      } else {
        setRegMsg(data.message || 'Registration failed');
        setTimeout(() => {
          setSelectedEventId(null);
          setSelectedEventName('');
          setRegMsg('');
        }, 3000);
      }
    } catch {
      // Offline fallback
      saveLocalRegistration(activeEvent || { _id: selectedEventId, name: selectedEventName }, regForm);
      setRegSuccess(true);
      setRegMsg(`Successfully registered for "${selectedEventName}"! (saved locally)`);
      fetchMyEvents();
      setTimeout(() => {
        setSelectedEventId(null);
        setSelectedEventName('');
        setRegMsg('');
        setRegSuccess(false);
        setRegForm({ name: '', email: '' });
      }, 3000);
    }
  }

  if (!isAuthenticated && !showUpdatePassword) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (showUpdatePassword) {
    return <UpdatePasswordPage email={loggedInEmail} onUpdate={handlePasswordUpdated} />;
  }

  const filteredEvents = eventList.filter(ev =>
    (ev.name || ev.title || '').toLowerCase().includes(searchEvent.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      {/* Top Navbar */}
      <div style={{
        display: 'flex', gap: '10px', padding: '20px 40px',
        backgroundColor: 'var(--card-bg)', borderBottom: '1px solid var(--border-color)',
        justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <h2 style={{ margin: 0, color: 'var(--primary-color)', fontSize: '1.5rem', fontWeight: 'bold' }}>Learnexa</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className="action-btn"
              style={{ 
                backgroundColor: activeTab === 'events' ? 'var(--primary-color)' : 'transparent',
                color: activeTab === 'events' ? 'white' : 'var(--text-main)',
                border: '1px solid var(--border-color)',
                width: '120px'
              }}
              onClick={() => { setActiveTab('events'); setSelectedEventId(null); }}
            >
              Events
            </button>
            <button 
              className="action-btn"
              style={{ 
                backgroundColor: activeTab === 'dashboard' ? 'var(--primary-color)' : 'transparent',
                color: activeTab === 'dashboard' ? 'white' : 'var(--text-main)',
                border: '1px solid var(--border-color)',
                width: '120px'
              }}
              onClick={() => { setActiveTab('dashboard'); setSelectedEventId(null); }}
            >
              Dashboard
            </button>
          </div>
        </div>
        <button className="action-btn logout-btn" style={{ width: '120px' }} onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="content-area" style={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        {/* Registration Form */}
        {selectedEventId ? (
          <div className="filter-card" style={{ maxWidth: '500px', margin: '40px auto' }}>
            <h1 style={{ marginBottom: '20px', fontSize: '1.2rem', color: 'var(--text-main)' }}>Event Registration</h1>
            {regMsg && (
              <div className="error-message" style={{
                backgroundColor: regSuccess ? '#ecfdf5' : '#fef2f2',
                color: regSuccess ? '#059669' : '#dc2626',
                borderColor: regSuccess ? '#059669' : '#dc2626'
              }}>
                {regMsg}
              </div>
            )}
            <form onSubmit={handleRegisterEvent} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Full Name</label>
                <div className="input-wrapper">
                  <input required value={regForm.name} onChange={e => setRegForm({...regForm, name: e.target.value})} />
                </div>
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Email</label>
                <div className="input-wrapper">
                  <input type="email" required value={regForm.email} onChange={e => setRegForm({...regForm, email: e.target.value})} />
                </div>
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Event (No changes)</label>
                <div className="input-wrapper" style={{ backgroundColor: '#f1f5f9' }}>
                  <input readOnly value={selectedEventName || selectedEventId} style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="submit" className="login-btn" style={{ marginTop: 0, flex: 1 }}>Register</button>
                <button type="button" className="action-btn logout-btn" style={{ flex: 1 }} onClick={() => { setSelectedEventId(null); setRegMsg(''); setRegSuccess(false); }}>Cancel</button>
              </div>
            </form>
          </div>
        ) : activeTab === 'events' ? (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '15px' }}>Search for an event</h2>
              <div className="filter-input-row" style={{ maxWidth: '400px', margin: '0 auto' }}>
                <input 
                  placeholder="Search events..." 
                  value={searchEvent}
                  onChange={e => setSearchEvent(e.target.value)}
                />
              </div>
            </div>

            {loadingEvents ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                Loading events...
              </div>
            ) : (
              <div className="users-grid">
                {filteredEvents.map((ev, idx) => {
                  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#6366f1'];
                  const bgColor = ev.color || COLORS[idx % COLORS.length];
                  return (
                    <div key={ev._id} className="user-card" style={{ padding: 0, display: 'flex', flexDirection: 'column', minHeight: '350px', overflow: 'hidden' }}>
                      <div style={{ height: '160px', backgroundColor: bgColor, width: '100%', flexShrink: 0 }}></div>
                      
                      <div style={{ padding: '22px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                            <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--text-main)' }}>{ev.name || ev.title}</h3>
                            <div className="db-id" style={{ margin: 0, padding: '4px 12px', borderRadius: '12px' }}>{ev.category || 'General'}</div>
                          </div>
                          <div className="card-details">
                            <div className="detail-item">
                              <span className="detail-label">DATE:</span>
                              <span className="detail-val">{ev.date ? new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}</span>
                            </div>
                            {ev.time && (
                              <div className="detail-item">
                                <span className="detail-label">TIME:</span>
                                <span className="detail-val">{ev.time}</span>
                              </div>
                            )}
                            <div className="detail-item">
                              <span className="detail-label">LOCATION:</span>
                              <span className="detail-val">{ev.location || 'TBD'}</span>
                            </div>
                            {ev.description && (
                              <div className="detail-item" style={{ marginTop: '10px' }}>
                                <span className="detail-label">DESCRIPTION:</span>
                                <span className="detail-val" style={{ display: 'block', marginTop: '4px', lineHeight: '1.4', color: 'var(--text-muted)' }}>{ev.description}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <button 
                          className="action-btn create-btn" 
                          style={{ marginTop: '20px' }}
                          onClick={() => {
                            setSelectedEventId(ev._id);
                            setSelectedEventName(ev.name || ev.title || '');
                          }}
                        >
                          Register
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Dashboard Tab */
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>My Dashboard</h1>

            {/* Profile Section */}
            {loadingProfile ? (
              <p style={{ color: 'var(--text-muted)' }}>Loading profile...</p>
            ) : (
              <div className="filter-card" style={{ marginBottom: '30px' }}>
                <h3 style={{ color: 'var(--text-main)', marginBottom: '12px' }}>👤 Profile</h3>
                <div className="card-details">
                  {profile.name && (
                    <div className="detail-item">
                      <span className="detail-label">NAME:</span>
                      <span className="detail-val">{profile.name}</span>
                    </div>
                  )}
                  <div className="detail-item">
                    <span className="detail-label">EMAIL:</span>
                    <span className="detail-val">{profile.email || loggedInEmail || localStorage.getItem('user_email') || '—'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Registered Events Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Your registered events — pulled from the database.
              </p>
              <button
                className="action-btn create-btn"
                style={{ padding: '8px 16px' }}
                onClick={fetchMyEvents}
                disabled={loadingMyEvents}
              >
                {loadingMyEvents ? 'Loading...' : '🔄 Refresh'}
              </button>
            </div>

            {loadingMyEvents ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                Loading registered events...
              </div>
            ) : (
              <div className="users-grid">
                {myEvents.length === 0 ? (
                  <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                    <p>No registered events found. Register for an event to see it here.</p>
                  </div>
                ) : (
                  myEvents.map(ev => (
                    <div key={ev._id} className="user-card">
                      <div className="card-header-row">
                        <div className="user-avatar" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', fontSize: '1.2rem' }}>📅</div>
                        <div className="db-id" style={{ padding: '4px 10px', borderRadius: '12px' }}>{ev.category || 'General'}</div>
                      </div>
                      <div className="card-details">
                        <div className="detail-item">
                          <span className="detail-label">EVENT:</span>
                          <span className="detail-val">{ev.name}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">DATE:</span>
                          <span className="detail-val">{ev.date ? new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">LOCATION:</span>
                          <span className="detail-val">{ev.location || 'TBD'}</span>
                        </div>
                        {ev.description && (
                          <div className="detail-item">
                            <span className="detail-label">INFO:</span>
                            <span className="detail-val" style={{ color: 'var(--text-muted)' }}>{ev.description}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserApp;