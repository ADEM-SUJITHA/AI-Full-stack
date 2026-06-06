import React, { useState, useEffect } from 'react';
import './admin.css';
import apiConfig from './apiConfig';

const EVENT_LIST = [
  { id: '660c07e812d34e9ba0cd99ef', title: 'Tech Summit 2026', category: 'Technology', date: 'Oct 15, 2026', time: '09:00 AM', location: 'San Francisco, CA', description: 'Annual summit focusing on the latest in technology.', color: '#3b82f6' },
  { id: '660c07e812d34e9ba0cd99f0', title: 'Innovation Expo 2026', category: 'Innovation', date: 'Nov 20, 2026', time: '10:00 AM', location: 'New York, NY', description: 'Showcase of cutting-edge innovations and startups.', color: '#8b5cf6' }
];

function LoginPage({ onLogin }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await fetch(apiConfig.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json().catch(() => ({}));

      if (data.success && data.token) {
        onLogin(formData.email, false);
        return;
      }

      // Local Fallback
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const localUser = provisioned[formData.email];
      if (localUser) {
        if (localUser.password === formData.password) {
          onLogin(formData.email, localUser.isFirstLogin === true);
          return;
        } else {
          setErrorMsg('Invalid credentials');
          return;
        }
      } else {
        // Public Access Fallback
        const publicUsers = JSON.parse(localStorage.getItem('publicUsers') || '{}');
        const pubUser = publicUsers[formData.email];
        if (pubUser) {
          if (pubUser.password === formData.password) {
            onLogin(formData.email, false);
            return;
          } else {
            setErrorMsg('Invalid credentials');
            return;
          }
        } else {
          // Auto-register new public user
          publicUsers[formData.email] = {
            email: formData.email,
            password: formData.password
          };
          localStorage.setItem('publicUsers', JSON.stringify(publicUsers));
          onLogin(formData.email, false);
          return;
        }
      }
    } catch (err) {
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      const localUser = provisioned[formData.email];
      if (localUser) {
        if (localUser.password === formData.password) {
          onLogin(formData.email, localUser.isFirstLogin === true);
          return;
        } else {
          setErrorMsg('Invalid credentials');
          return;
        }
      } else {
        const publicUsers = JSON.parse(localStorage.getItem('publicUsers') || '{}');
        const pubUser = publicUsers[formData.email];
        if (pubUser) {
          if (pubUser.password === formData.password) {
            onLogin(formData.email, false);
            return;
          } else {
            setErrorMsg('Invalid credentials');
            return;
          }
        } else {
          publicUsers[formData.email] = {
            email: formData.email,
            password: formData.password
          };
          localStorage.setItem('publicUsers', JSON.stringify(publicUsers));
          onLogin(formData.email, false);
          return;
        }
      }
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

    try {
      const res = await fetch(apiConfig.updatePassword || 'http://localhost:5000/api/users/update-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, currentPassword, newPassword })
      });
      const data = await res.json().catch(() => ({}));

      if (data.success) {
        const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
        if (provisioned[email]) {
          provisioned[email].password = newPassword;
          localStorage.setItem('provisionedUsers', JSON.stringify(provisioned));
        }
        onUpdate();
        return;
      }

      const provisionedLocal = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      if (provisionedLocal[email]) {
         if (provisionedLocal[email].password !== currentPassword) {
           setErrorMsg('Incorrect current password');
           setIsLoading(false);
           return;
         }
         provisionedLocal[email].password = newPassword;
         provisionedLocal[email].isFirstLogin = false;
         localStorage.setItem('provisionedUsers', JSON.stringify(provisionedLocal));
         onUpdate();
         return;
      }

      setErrorMsg(data.message || 'Failed to update password');
    } catch (err) {
      const provisioned = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
      if (provisioned[email]) {
         if (provisioned[email].password !== currentPassword) {
           setErrorMsg('Incorrect current password');
           setIsLoading(false);
           return;
         }
         provisioned[email].password = newPassword;
         provisioned[email].isFirstLogin = false;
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

  // Event Registration State
  const [regForm, setRegForm] = useState({ name: '', email: '' });
  const [regMsg, setRegMsg] = useState('');

  // Dashboard state
  const [allUsers, setAllUsers] = useState([]);
  const [searchEvent, setSearchEvent] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      loadUsers();
      // Poll for users to keep synced
      const interval = setInterval(loadUsers, 2000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const loadUsers = () => {
    const saved = localStorage.getItem('provisionedUsers');
    if (saved) {
      const parsed = JSON.parse(saved);
      setAllUsers(Object.values(parsed).map((u, idx) => ({ id: 1000 + idx, ...u })));
    } else {
      setAllUsers([]);
    }
  };

  const handleLogin = (email, needsUpdate) => {
    if (needsUpdate) {
      setLoggedInEmail(email);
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

  const handleLogout = () => {
    localStorage.removeItem('user_auth');
    setIsAuthenticated(false);
    setShowUpdatePassword(false);
  };

  const handleRegisterEvent = (e) => {
    e.preventDefault();
    setRegMsg(`Successfully registered ${regForm.name} for Event ID: ${selectedEventId}`);
    setTimeout(() => {
      setSelectedEventId(null);
      setRegMsg('');
      setRegForm({ name: '', email: '' });
    }, 3000);
  };

  if (!isAuthenticated && !showUpdatePassword) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (showUpdatePassword) {
    return <UpdatePasswordPage email={loggedInEmail} onUpdate={handlePasswordUpdated} />;
  }

  const filteredEvents = EVENT_LIST.filter(ev => 
    ev.title.toLowerCase().includes(searchEvent.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      {/* Top Navbar matching the sketch */}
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
        {selectedEventId ? (
          <div className="filter-card" style={{ maxWidth: '500px', margin: '40px auto' }}>
            <h1 style={{ marginBottom: '20px', fontSize: '1.2rem', color: 'var(--text-main)' }}>Event Registration</h1>
            {regMsg && <div className="error-message" style={{ backgroundColor: '#ecfdf5', color: '#059669', borderColor: '#059669' }}>{regMsg}</div>}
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
                <label>Event ID (No changes)</label>
                <div className="input-wrapper" style={{ backgroundColor: '#f1f5f9' }}>
                  <input readOnly value={selectedEventId} style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="submit" className="login-btn" style={{ marginTop: 0, flex: 1 }}>Register</button>
                <button type="button" className="action-btn logout-btn" style={{ flex: 1 }} onClick={() => setSelectedEventId(null)}>Cancel</button>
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
            <div className="users-grid">
              {filteredEvents.map(ev => (
                <div key={ev.id} className="user-card" style={{ padding: 0, display: 'flex', flexDirection: 'column', minHeight: '350px', overflow: 'hidden' }}>
                  <div style={{ height: '160px', backgroundColor: ev.color || '#3b82f6', width: '100%', flexShrink: 0 }}></div>
                  
                  <div style={{ padding: '22px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                        <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--text-main)' }}>{ev.title}</h3>
                        <div className="db-id" style={{ margin: 0, padding: '4px 12px', borderRadius: '12px' }}>{ev.category}</div>
                      </div>
                      <div className="card-details">
                        <div className="detail-item">
                          <span className="detail-label">DATE:</span>
                          <span className="detail-val">{ev.date}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">TIME:</span>
                          <span className="detail-val">{ev.time}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">LOCATION:</span>
                          <span className="detail-val">{ev.location}</span>
                        </div>
                        <div className="detail-item" style={{ marginTop: '10px' }}>
                          <span className="detail-label">DESCRIPTION:</span>
                          <span className="detail-val" style={{ display: 'block', marginTop: '4px', lineHeight: '1.4', color: 'var(--text-muted)' }}>{ev.description}</span>
                        </div>
                      </div>
                    </div>
                    <button 
                      className="action-btn create-btn" 
                      style={{ marginTop: '20px' }}
                      onClick={() => setSelectedEventId(ev.id)}
                    >
                      Register
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>Admin Dashboard</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>
              All users profiles which are in the admin page. (Syncs automatically when created/deleted in admin page)
            </p>
            
            <div className="users-grid">
              {allUsers.length === 0 ? (
                <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                  <p>No users found in database.</p>
                </div>
              ) : (
                allUsers.map(user => (
                  <div key={user.email} className="user-card">
                    <div className="card-header-row">
                      <div className="user-avatar">{user.name.substring(0, 2).toUpperCase()}</div>
                      <div className="db-id">DATABASE ID: {user.id}</div>
                    </div>
                    <div className="card-details">
                      <div className="detail-item">
                        <span className="detail-label">NAME:</span>
                        <span className="detail-val">{user.name}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">EMAIL:</span>
                        <span className="detail-val">{user.email}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">COLLEGE:</span>
                        <span className="detail-val">{user.college || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserApp;