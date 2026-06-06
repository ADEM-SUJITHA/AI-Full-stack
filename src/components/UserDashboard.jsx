import React, { useState, useEffect } from 'react';
import apiConfig from '../apiConfig';
import './UserDashboard.css';

function UserDashboard({ token, log, addToast }) {
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [events, setEvents] = useState([]);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch(apiConfig.getProfile, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.user) {
        setProfile({ name: data.user.name, email: data.user.email });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const res = await fetch(apiConfig.updateProfile, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profile)
      });
      const data = await res.json();
      log('PUT /api/users/profile', data);
      if (data.success) {
        addToast('Profile Updated', 'Your profile details have been updated.', 'success');
      } else {
        addToast('Profile Update Fail', data.message || 'Unable to update profile.', 'danger');
      }
    } catch (err) {
      log('PUT /api/users/profile Error', { error: err.message });
      addToast('Connection Error', 'Failed to contact update servers.', 'danger');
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
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });
      const data = await res.json();
      log('PUT /api/auth/change-password', data);
      if (data.success) {
        addToast('Password Changed', 'Password updated successfully.', 'success');
        setPasswordForm({ currentPassword: '', newPassword: '' });
      } else {
        addToast('Password Error', data.message || 'Unable to change password.', 'danger');
      }
    } catch (err) {
      log('PUT /api/auth/change-password Error', { error: err.message });
      addToast('Connection Error', 'Failed to reach change password gate.', 'danger');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await fetch(apiConfig.getRegisteredEvents, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      log('GET /api/users/events', data);
      if (data.success && data.events) {
        setEvents(data.events);
        addToast('Sync Complete', `Synchronized ${data.events.length} event schedule(s).`, 'success');
      } else {
        addToast('Sync Fail', data.message || 'Unable to fetch events.', 'danger');
      }
    } catch (err) {
      log('GET /api/users/events Error', { error: err.message });
      addToast('Connection Error', 'Events feed server unreachable.', 'danger');
    } finally {
      setLoadingEvents(false);
    }
  };

  return (
    <div className="section-grid">
      <div className="card">
        <h2>👤 Profile Customization</h2>
        <form onSubmit={handleUpdateProfile} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '24px', marginBottom: '24px' }}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-control" type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input className="form-control" type="email" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={updatingProfile}>
            {updatingProfile ? 'Updating...' : 'Update Details'}
          </button>
        </form>

        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: 'white' }}>🔒 Credentials Gate</h3>
        <form onSubmit={handleChangePassword}>
          <div className="form-group">
            <label>Current Temporary Password</label>
            <input className="form-control" type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>New Secure Password</label>
            <input className="form-control" type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} required />
          </div>
          <button type="submit" className="btn" style={{ width: '100%', justifyContent: 'center', background: 'rgba(255, 255, 255, 0.05)', color: 'white' }} disabled={updatingPassword}>
            {updatingPassword ? 'Updating...' : 'Change Credentials'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>📅 Registered Event Schedule</h2>
        <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginBottom: '20px', lineHeight: '1.4' }}>
          Check and synchronize your active registered events list pulling directly from the Brillon cloud ledger database.
        </p>
        <button onClick={fetchEvents} className="btn btn-success" style={{ width: '100%', justifyContent: 'center', marginBottom: '24px' }} disabled={loadingEvents}>
          {loadingEvents ? 'Synchronizing...' : '🔄 Pull Scheduled Events'}
        </button>

        {events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed rgba(255, 255, 255, 0.1)', borderRadius: '8px', color: 'var(--text-muted)' }}>
            No registered events found. Use the sync button above to check.
          </div>
        ) : (
          <ul className="events-list" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {events.map((ev) => (
              <li key={ev._id} className="event-item" style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '16px', borderRadius: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'white' }}>{ev.name}</strong>
                  <span className="role-badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                    {ev.category || 'General'}
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                  <span>📅 {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBD'}</span>
                  <span>📍 {ev.location || 'Online'}</span>
                </div>
                {ev.description && (
                  <p style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                    {ev.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;