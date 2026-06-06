import React, { useState, useEffect } from 'react';
import apiConfig from '../apiConfig';

function Dashboard({ token, role, log, addToast, navigateToTab }) {
  const [subTab, setSubTab] = useState('overview');
  const [profile, setProfile] = useState({ name: 'User', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [myEvents, setMyEvents] = useState([]);
  const [stats, setStats] = useState({ totalRegistrations: 0, upcomingEvents: 4, todayRegistrations: 0 });
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchMyEvents();
    if (role === 'admin') fetchAdminStats();
  }, [role]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(apiConfig.getProfile, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.user) {
        setProfile({ name: data.user.name || 'User', email: data.user.email || '' });
        log('GET /api/users/profile', data);
      }
    } catch (err) {
      console.error('Profile fetch failed.', err);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const res = await fetch(apiConfig.getAllRegistrations, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.registrations) {
        const today = new Date().toISOString().split('T')[0];
        setStats(prev => ({
          ...prev,
          totalRegistrations: data.registrations.length,
          todayRegistrations: data.registrations.filter(r =>
            (r.registeredAt || '').split('T')[0] === today
          ).length
        }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchMyEvents = async () => {
    try {
      const res = await fetch(apiConfig.getRegisteredEvents, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.events) {
        setMyEvents(data.events);
        log('GET /api/users/events', data);
      }
    } catch (err) { console.error(err); }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const res = await fetch(apiConfig.updateProfile, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      const data = await res.json();
      log('PUT /api/users/profile', data);
      if (data.success) {
        addToast('Profile Updated', 'Your details have been saved.', 'success');
        setEditingProfile(false);
      } else {
        addToast('Error', data.message || 'Failed to update profile.', 'danger');
      }
    } catch (err) {
      addToast('Connection Error', 'Unable to reach servers.', 'danger');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setUpdatingPassword(true);
    try {
      const res = await fetch(apiConfig.changePassword, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordForm)
      });
      const data = await res.json();
      log('PUT /api/auth/change-password', data);
      if (data.success) {
        addToast('Password Updated', 'Your password has been changed.', 'success');
        setPasswordForm({ currentPassword: '', newPassword: '' });
      } else {
        addToast('Error', data.message || 'Failed to change password.', 'danger');
      }
    } catch (err) {
      addToast('Connection Error', 'Server unreachable.', 'danger');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const initials = profile.name ? profile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

  return (
    <div className="dashboard-container">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div>
          <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.6, marginBottom: '6px' }}>
            {role === 'admin' ? '👑 Administrator Dashboard' : '🎓 Student Dashboard'}
          </div>
          <h2>Welcome back, {profile.name}!</h2>
          <p>Manage your events, profile, and track your registrations.</p>
        </div>
        <button className="btn" onClick={() => navigateToTab('events')}>
          Browse Events →
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        {/* Profile Card */}
        <div className="stats-card">
          <div className="stats-avatar">{initials}</div>
          <div className="stats-info">
            <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-dark)' }}>{profile.name}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '2px' }}>{profile.email}</span>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-avatar" style={{ background: '#ecfdf5', color: '#059669' }}>📋</div>
          <div className="stats-info">
            <span className="stats-value">{role === 'admin' ? stats.totalRegistrations : myEvents.length}</span>
            <span className="stats-label">{role === 'admin' ? 'Total Registrations' : 'My Enrolled Events'}</span>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-avatar" style={{ background: '#fffbeb', color: '#d97706' }}>📅</div>
          <div className="stats-info">
            <span className="stats-value">{stats.upcomingEvents}</span>
            <span className="stats-label">Upcoming Events</span>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-avatar" style={{ background: '#fdf2f8', color: 'var(--primary)' }}>🔑</div>
          <div className="stats-info">
            <span className="stats-value" style={{ fontSize: '1.2rem', textTransform: 'capitalize' }}>{role}</span>
            <span className="stats-label">Account Role</span>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="dashboard-subtabs">
        {['overview', 'profile', 'my-events'].map(tab => (
          <button
            key={tab}
            className={`subtab-btn ${subTab === tab ? 'active' : ''}`}
            onClick={() => setSubTab(tab)}
          >
            {tab === 'overview' && '📊 Overview'}
            {tab === 'profile' && '👤 Profile'}
            {tab === 'my-events' && `🎫 My Events (${myEvents.length})`}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {subTab === 'overview' && (
        <div className="subtab-content-grid">
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '0' }}>
              Quick Stats
            </h3>
            <div className="quick-stats-list">
              {[
                { label: 'Academic Year', value: '2026' },
                { label: 'Active Registrations', value: role === 'admin' ? `${stats.totalRegistrations}` : `${myEvents.length}` },
                { label: 'Last Login', value: 'Today' },
                { label: 'Account Status', value: <span style={{ color: '#059669', fontWeight: 700 }}>● Active</span> },
                { label: 'Role', value: <span style={{ textTransform: 'capitalize', color: 'var(--primary)', fontWeight: 700 }}>{role}</span> }
              ].map((item, i) => (
                <div key={i} className="quick-stats-item">
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="next-event-card">
            <span className="label-tag">⭐ Featured Event</span>
            <h3>Cloud Computing Summit</h3>
            <div className="meta-row">
              <span>📅 Thursday, July 15, 2026 — 10:00 AM</span>
              <span>📍 Online & Pune Summit Center</span>
              <span>⏱ Duration: 5 Hours</span>
            </div>
            <button className="btn btn-white" onClick={() => navigateToTab('events')}>
              Register Now →
            </button>
          </div>
        </div>
      )}

      {/* Profile Tab */}
      {subTab === 'profile' && (
        <div className="subtab-content-grid" style={{ gridTemplateColumns: '1fr' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Profile Information</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '2px' }}>Update your name and email address</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditingProfile(!editingProfile)}>
                {editingProfile ? 'Cancel' : '✏️ Edit'}
              </button>
            </div>

            {!editingProfile ? (
              <div className="profile-info-grid">
                <div className="profile-field">
                  <div className="profile-field-label">Full Name</div>
                  <div className="profile-field-value">{profile.name}</div>
                </div>
                <div className="profile-field">
                  <div className="profile-field-label">Email Address</div>
                  <div className="profile-field-value">{profile.email}</div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '480px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Full Name</label>
                  <input className="form-control" type="text" value={profile.name}
                    onChange={e => setProfile({ ...profile, name: e.target.value })} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Email Address</label>
                  <input className="form-control" type="email" value={profile.email}
                    onChange={e => setProfile({ ...profile, email: e.target.value })} required />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" className="btn btn-sm" disabled={updatingProfile}>
                    {updatingProfile ? 'Saving...' : '✓ Save Changes'}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingProfile(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <hr className="section-divider" />

            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>Change Password</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginBottom: '20px' }}>
                Ensure your account is secure by using a strong password.
              </p>
              <form onSubmit={handleChangePassword} style={{ maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Current Password</label>
                  <input className="form-control" type="password" placeholder="Enter current password"
                    value={passwordForm.currentPassword}
                    onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>New Password</label>
                  <input className="form-control" type="password" placeholder="Enter new password"
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }} disabled={updatingPassword}>
                  {updatingPassword ? 'Updating...' : '🔒 Update Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* My Events Tab */}
      {subTab === 'my-events' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-light)' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>My Registered Events</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '2px' }}>
                {myEvents.length} event{myEvents.length !== 1 ? 's' : ''} registered
              </p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={fetchMyEvents}>🔄 Refresh</button>
          </div>

          {myEvents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎫</div>
              <h4>No events registered yet</h4>
              <p>Browse available events and register to see them here.</p>
              <button className="btn btn-sm" style={{ marginTop: '16px' }} onClick={() => navigateToTab('events')}>
                Browse Events
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {myEvents.map(ev => (
                <div key={ev._id} className="event-portal-card">
                  <div className="event-card-banner" style={{ height: '90px', background: 'linear-gradient(135deg, #6d28d9 0%, #a435f0 100%)' }}>
                    <span className="event-card-category-badge">{ev.category || 'General'}</span>
                    <strong className="event-card-title" style={{ fontSize: '0.95rem' }}>{ev.name}</strong>
                  </div>
                  <div className="event-card-body" style={{ padding: '14px', gap: '8px' }}>
                    <div className="event-info-line">📅 {ev.date ? new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBA'}</div>
                    <div className="event-info-line">📍 {ev.location || 'N/A'}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
