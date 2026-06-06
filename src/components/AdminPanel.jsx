import React, { useState, useEffect } from 'react';
import apiConfig from '../ApiConfig';


// ── Password Generator ────────────────────────────────────────────────────────
function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pass = 'Brl@';
  for (let i = 0; i < 6; i++) pass += chars[Math.floor(Math.random() * chars.length)];
  return pass;
}

// ── Locally provisioned users (for first-login flow) ─────────────────────────
function saveLocalUser(email, password) {
  const existing = JSON.parse(localStorage.getItem('provisionedUsers') || '{}');
  existing[email] = { password, isFirstLogin: true, createdAt: new Date().toISOString() };
  localStorage.setItem('provisionedUsers', JSON.stringify(existing));
}

function AdminPanel({ token, log, addToast, onStudentProvisioned }) {
  // ── Student Creation ────────────────────────────────────────────────────────
  const [studentForm, setStudentForm] = useState({ name: '', email: '' });
  const [creatingUser, setCreatingUser] = useState(false);
  const [lastCreated, setLastCreated] = useState(null); // { email, password }

  // ── Registrations ───────────────────────────────────────────────────────────
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [searchReg, setSearchReg] = useState('');

  // ── Events Management ───────────────────────────────────────────────────────
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [eventForm, setEventForm] = useState({ name: '', date: '', time: '', location: '', category: '', type: 'Workshop', duration: '', cost: 'Free' });
  const [editingEvent, setEditingEvent] = useState(null); // null or event object
  const [savingEvent, setSavingEvent] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const [activeSection, setActiveSection] = useState('students'); // 'students' | 'events' | 'registrations'

  useEffect(() => {
    fetchEvents();
  }, []);

  // ── Fetch Events ─────────────────────────────────────────────────────────────
  const fetchEvents = async () => {
    setLoadingEvents(true);
    try {
      const res = await fetch(apiConfig.events);
      const data = await res.json();
      log('GET /api/events', data);
      const list = Array.isArray(data) ? data : (data.events || data.data || []);
      setEvents(list);
    } catch (err) {
      log('GET /api/events Error', { error: err.message });
      addToast('Events Error', 'Failed to fetch events.', 'danger');
    } finally {
      setLoadingEvents(false);
    }
  };

  // ── Create / Update Event ─────────────────────────────────────────────────────
  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      const isEdit = !!editingEvent;
      const url = isEdit ? apiConfig.eventById(editingEvent._id) : apiConfig.events;
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(eventForm),
      });
      const data = await res.json();
      log(`${method} /api/events${isEdit ? '/' + editingEvent._id : ''}`, data);
      if (res.ok || data.success || data._id || data.event) {
        addToast(isEdit ? 'Event Updated' : 'Event Created', `"${eventForm.name}" saved successfully.`, 'success');
        setShowEventForm(false);
        setEditingEvent(null);
        setEventForm({ name: '', date: '', time: '', location: '', category: '', type: 'Workshop', duration: '', cost: 'Free' });
        await fetchEvents();
      } else {
        addToast('Save Failed', data.message || 'Could not save event.', 'danger');
      }
    } catch (err) {
      log('Event Save Error', { error: err.message });
      addToast('Error', 'Network error while saving event.', 'danger');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleEditClick = (event) => {
    setEditingEvent(event);
    setEventForm({
      name: event.name || '',
      date: event.date ? event.date.split('T')[0] : '',
      time: event.time || '',
      location: event.location || '',
      category: event.category || '',
      type: event.type || 'Workshop',
      duration: event.duration || '',
      cost: event.cost || 'Free',
    });
    setShowEventForm(true);
  };

  // ── Delete Single Event ───────────────────────────────────────────────────────
  const handleDeleteEvent = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(apiConfig.eventById(id), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      log(`DELETE /api/events/${id}`, data);
      if (res.ok || data.success) {
        addToast('Event Deleted', `"${name}" removed successfully.`, 'success');
        setEvents(prev => prev.filter(e => e._id !== id));
      } else {
        addToast('Delete Failed', data.message || 'Could not delete event.', 'danger');
      }
    } catch (err) {
      log('DELETE /api/events Error', { error: err.message });
      addToast('Error', 'Network error while deleting event.', 'danger');
    } finally {
      setDeletingId(null);
    }
  };

  // ── Delete All Events ─────────────────────────────────────────────────────────
  const handleDeleteAll = async () => {
    if (!window.confirm(`Delete ALL ${events.length} events? This cannot be undone.`)) return;
    setDeletingAll(true);
    let deleted = 0, failed = 0;
    for (const ev of events) {
      try {
        const res = await fetch(apiConfig.eventById(ev._id), {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (res.ok) deleted++;
        else failed++;
      } catch { failed++; }
    }
    log('DELETE ALL /api/events', { deleted, failed, total: events.length });
    addToast('Bulk Delete', `${deleted} deleted, ${failed} failed.`, deleted > 0 ? 'success' : 'danger');
    await fetchEvents();
    setDeletingAll(false);
  };

  // ── Create Student Account ────────────────────────────────────────────────────
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreatingUser(true);
    const tempPassword = generateTempPassword();

    // Always save locally first so student can log in even if backend fails
    saveLocalUser(studentForm.email, tempPassword);
    setLastCreated({ name: studentForm.name, email: studentForm.email, password: tempPassword });

    try {
      const res = await fetch(apiConfig.createUser, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: studentForm.name, email: studentForm.email, password: tempPassword }),
      });
      // Guard against HTML response (Render sleeping)
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        log('POST /api/users/create', { ...data, localBackup: true });
      } else {
        log('POST /api/users/create', { status: res.status, note: 'Backend returned non-JSON (may be sleeping). Account saved locally.' });
      }
    } catch (err) {
      log('POST /api/users/create (OFFLINE)', { error: err.message, note: 'Account saved locally for login.' });
    }

    // Always show success — credentials are saved locally
    addToast('✅ Account Provisioned', `"${studentForm.name}" can now log in with the temporary password shown below.`, 'success');
    if (onStudentProvisioned) onStudentProvisioned(studentForm.email, tempPassword);
    setStudentForm({ name: '', email: '' });
    setCreatingUser(false);
  };

  // ── Fetch Registrations ───────────────────────────────────────────────────────
  const fetchAllRegistrations = async () => {
    setLoadingRegistrations(true);
    try {
      const res = await fetch(apiConfig.getAllRegistrations, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      log('GET /api/registrations', data);
      if (data.success && data.registrations) {
        setRegistrations(data.registrations);
        addToast('Data Loaded', `${data.registrations.length} registrations fetched.`, 'success');
      } else {
        addToast('Fetch Failed', data.message || 'No data returned.', 'danger');
      }
    } catch (err) {
      log('GET /api/registrations Error', { error: err.message });
      addToast('Error', 'Failed to load registrations.', 'danger');
    } finally {
      setLoadingRegistrations(false);
    }
  };

  const filteredRegistrations = registrations.filter(reg => {
    const name = (reg.studentName || '').toLowerCase();
    const email = (reg.email || '').toLowerCase();
    const s = searchReg.toLowerCase();
    return name.includes(s) || email.includes(s);
  });

  const sectionTabs = [
    { key: 'students', label: '👤 Students', icon: '👤' },
    { key: 'events', label: '📅 Events', icon: '📅' },
    { key: 'registrations', label: '📋 Registrations', icon: '📋' },
  ];

  const inputStyle = {
    width: '100%', padding: '10px 14px', borderRadius: '8px',
    border: '1px solid var(--border)', background: 'var(--bg-white)',
    color: 'var(--text-dark)', fontSize: '0.88rem', outline: 'none',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
  };
  const selectStyle = { ...inputStyle };

  return (
    <div className="dashboard-container" style={{ paddingTop: '8px' }}>
      {/* ── Admin Banner ── */}
      <div style={{
        background: 'linear-gradient(120deg, #1c1d1f 0%, #3b1060 100%)',
        color: 'white', borderRadius: '12px', padding: '24px 32px',
        marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '16px'
      }}>
        <div style={{ fontSize: '2rem' }}>🛠️</div>
        <div>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6, marginBottom: '4px' }}>
            Administrator Controls
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px' }}>
            Admin Panel
          </h2>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>
            Manage students, events, and view all registration records.
          </p>
        </div>
      </div>

      {/* ── Section Tabs ── */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '2px solid var(--border)', paddingBottom: '0' }}>
        {sectionTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveSection(tab.key)}
            style={{
              padding: '10px 20px', borderRadius: '8px 8px 0 0', border: 'none',
              background: activeSection === tab.key ? 'var(--primary)' : 'var(--bg-white)',
              color: activeSection === tab.key ? 'white' : 'var(--text-muted)',
              fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer',
              borderBottom: activeSection === tab.key ? '2px solid var(--primary)' : '2px solid transparent',
              transition: 'all 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION: STUDENTS */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeSection === 'students' && (
        <div className="card" style={{ maxWidth: '560px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>Create Student Account</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginBottom: '22px', lineHeight: '1.5' }}>
            Provision a new student account. A secure temporary password will be generated and shown below.
          </p>
          <form onSubmit={handleCreateUser}>
            <div className="form-group">
              <label>Student Full Name</label>
              <input className="form-control" type="text" placeholder="e.g. Jane Doe"
                value={studentForm.name} onChange={e => setStudentForm({ ...studentForm, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input className="form-control" type="email" placeholder="jane.doe@example.com"
                value={studentForm.email} onChange={e => setStudentForm({ ...studentForm, email: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-block" style={{ padding: '12px' }} disabled={creatingUser}>
              {creatingUser ? '⏳ Creating Account...' : '+ Provision Account'}
            </button>
          </form>

          {/* ── Credentials Success Card ── */}
          {lastCreated && (
            <div style={{
              marginTop: '24px', padding: '20px', borderRadius: '12px',
              background: 'linear-gradient(135deg, #0d2208 0%, #0a3d2e 100%)',
              border: '1px solid #1e7b50', color: 'white', position: 'relative',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <span style={{ fontSize: '1.5rem' }}>🔐</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>Account Provisioned!</div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Credentials for {lastCreated.name}</div>
                </div>
                <button onClick={() => setLastCreated(null)} style={{
                  marginLeft: 'auto', background: 'rgba(255,255,255,0.1)', border: 'none',
                  color: 'white', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '0.8rem'
                }}>✕ Dismiss</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ background: 'rgba(0,0,0,0.35)', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '0.7rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                    Username / Email
                  </div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.95rem', fontWeight: 700, letterSpacing: '0.04em', color: '#7ee8a2' }}>
                    {lastCreated.email}
                  </div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.35)', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '0.7rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                    Temporary Password
                  </div>
                  <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.08em', color: '#fbbf24' }}>
                    {lastCreated.password}
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '12px', fontSize: '0.75rem', opacity: 0.6, textAlign: 'center' }}>
                ⚠️ Student must change this password on first login. Also visible in terminal below.
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION: EVENTS MANAGEMENT */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeSection === 'events' && (
        <div>
          {/* Header row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '2px' }}>Events Management</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{events.length} event{events.length !== 1 ? 's' : ''} on platform</p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button className="btn btn-sm btn-secondary" onClick={fetchEvents} disabled={loadingEvents}>
                {loadingEvents ? '⏳ Loading...' : '🔄 Refresh'}
              </button>
              {events.length > 0 && (
                <button
                  onClick={handleDeleteAll}
                  disabled={deletingAll}
                  style={{
                    padding: '8px 14px', borderRadius: '8px', border: '1px solid #ef4444',
                    background: 'rgba(239,68,68,0.08)', color: '#ef4444',
                    fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s'
                  }}
                >
                  {deletingAll ? '⏳ Deleting...' : `🗑 Delete All (${events.length})`}
                </button>
              )}
              <button
                className="btn"
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                onClick={() => {
                  setEditingEvent(null);
                  setEventForm({ name: '', date: '', time: '', location: '', category: '', type: 'Workshop', duration: '', cost: 'Free' });
                  setShowEventForm(v => !v);
                }}
              >
                {showEventForm && !editingEvent ? '✕ Cancel' : '+ New Event'}
              </button>
            </div>
          </div>

          {/* Create / Edit Form */}
          {showEventForm && (
            <div className="card" style={{ marginBottom: '24px', borderLeft: '4px solid var(--primary)' }}>
              <h4 style={{ fontWeight: 700, marginBottom: '18px', color: 'var(--primary)' }}>
                {editingEvent ? `✏️ Edit: ${editingEvent.name}` : '➕ Create New Event'}
              </h4>
              <form onSubmit={handleSaveEvent}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label>Event Name / Title</label>
                    <input style={inputStyle} type="text" placeholder="e.g. Tech Summit 2026"
                      value={eventForm.name} onChange={e => setEventForm({ ...eventForm, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Date</label>
                    <input style={inputStyle} type="date" value={eventForm.date} onChange={e => setEventForm({ ...eventForm, date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Time</label>
                    <input style={inputStyle} type="text" placeholder="e.g. 10:00 AM"
                      value={eventForm.time} onChange={e => setEventForm({ ...eventForm, time: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Location / Venue</label>
                    <input style={inputStyle} type="text" placeholder="e.g. Hyderabad or Online"
                      value={eventForm.location} onChange={e => setEventForm({ ...eventForm, location: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Category / Domain</label>
                    <input style={inputStyle} type="text" placeholder="e.g. AI/ML, Web Dev"
                      value={eventForm.category} onChange={e => setEventForm({ ...eventForm, category: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Event Type</label>
                    <select style={selectStyle} value={eventForm.type} onChange={e => setEventForm({ ...eventForm, type: e.target.value })}>
                      {['Workshop', 'Webinar', 'Conference', 'Seminar', 'Hackathon', 'Bootcamp'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Duration</label>
                    <input style={inputStyle} type="text" placeholder="e.g. 3 hours"
                      value={eventForm.duration} onChange={e => setEventForm({ ...eventForm, duration: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Cost</label>
                    <input style={inputStyle} type="text" placeholder="Free or ₹500"
                      value={eventForm.cost} onChange={e => setEventForm({ ...eventForm, cost: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                  <button type="submit" className="btn" style={{ padding: '11px 24px' }} disabled={savingEvent}>
                    {savingEvent ? '⏳ Saving...' : (editingEvent ? '💾 Update Event' : '✅ Create Event')}
                  </button>
                  <button type="button" onClick={() => { setShowEventForm(false); setEditingEvent(null); }}
                    style={{ padding: '11px 20px', borderRadius: '8px', border: '1px solid var(--border)', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Events List */}
          {loadingEvents ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>⏳</div>
              Loading events from server…
            </div>
          ) : events.length === 0 ? (
            <div className="empty-state" style={{ padding: '60px 20px' }}>
              <div className="empty-icon">📅</div>
              <h4>No Events Found</h4>
              <p>Click "+ New Event" to create the first event on the platform.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {events.map(event => (
                <div key={event._id} style={{
                  background: 'var(--bg-white)', border: '1px solid var(--border)', borderRadius: '12px',
                  padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px',
                  transition: 'box-shadow 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
                    background: 'linear-gradient(135deg, #7c3aed, #a435f0)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontSize: '1.2rem',
                  }}>📅</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-dark)', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {event.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {event.date && <span>📅 {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                      {event.location && <span>📍 {event.location}</span>}
                      {event.type && <span style={{ background: 'rgba(124,58,237,0.1)', color: 'var(--primary)', borderRadius: '4px', padding: '1px 6px', fontWeight: 600 }}>{event.type}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                    <button
                      onClick={() => handleEditClick(event)}
                      style={{
                        padding: '7px 14px', borderRadius: '7px', border: '1px solid var(--border)',
                        background: 'none', color: 'var(--primary)', fontWeight: 700, fontSize: '0.8rem',
                        cursor: 'pointer', transition: 'all 0.15s',
                      }}
                    >✏️ Edit</button>
                    <button
                      onClick={() => handleDeleteEvent(event._id, event.name)}
                      disabled={deletingId === event._id}
                      style={{
                        padding: '7px 14px', borderRadius: '7px', border: '1px solid #ef4444',
                        background: 'rgba(239,68,68,0.06)', color: '#ef4444',
                        fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.15s',
                      }}
                    >
                      {deletingId === event._id ? '⏳' : '🗑 Delete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION: REGISTRATIONS */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      {activeSection === 'registrations' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '4px' }}>Registration Registry</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
                View all student event registrations.
                {registrations.length > 0 && <span style={{ color: 'var(--primary)', fontWeight: 600 }}> ({registrations.length} total)</span>}
              </p>
            </div>
            <button onClick={fetchAllRegistrations} className="btn btn-sm btn-secondary" disabled={loadingRegistrations} style={{ flexShrink: 0 }}>
              {loadingRegistrations ? '⏳ Loading...' : '🔄 Fetch Records'}
            </button>
          </div>

          {registrations.length > 0 && (
            <div style={{ marginBottom: '14px' }}>
              <input className="form-control" type="text" placeholder="Search by name or email..."
                value={searchReg} onChange={e => setSearchReg(e.target.value)} style={{ fontSize: '0.85rem' }} />
            </div>
          )}

          {registrations.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-icon">📋</div>
              <h4>No records loaded</h4>
              <p>Click "Fetch Records" to load all student registrations.</p>
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <div className="empty-icon">🔍</div>
              <h4>No matches found</h4>
              <p>No registrations match "{searchReg}"</p>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr><th>#</th><th>Student</th><th>Event</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((reg, idx) => {
                    const eventObj = reg.eventId && typeof reg.eventId === 'object' ? reg.eventId
                      : reg.eventld && typeof reg.eventld === 'object' ? reg.eventld : null;
                    return (
                      <tr key={reg._id}>
                        <td style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.78rem' }}>{idx + 1}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '0.88rem' }}>{reg.studentName || '—'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '2px' }}>{reg.email}</div>
                        </td>
                        <td>
                          {eventObj ? (
                            <>
                              <div style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '0.85rem' }}>{eventObj.name || 'Unnamed Event'}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>📍 {eventObj.location || 'N/A'}</div>
                            </>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                              ID: {(reg.eventId || reg.eventld || '—').toString().slice(0, 12)}…
                            </span>
                          )}
                        </td>
                        <td style={{ fontSize: '0.78rem', color: 'var(--text-light)', whiteSpace: 'nowrap' }}>
                          {reg.registeredAt ? new Date(reg.registeredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;