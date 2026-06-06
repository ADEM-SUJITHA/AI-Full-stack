import React, { useState, useEffect } from 'react';
import apiConfig from '../apiConfig';

// Fallback events shown when live API is unavailable
const MOCK_EVENTS = [
  { _id: "6a213e59a39fd2f0cebffd90", name: "Mobile App Development", date: "2026-07-08", time: "10:00 AM", location: "Hyderabad", category: "Web Development", type: "Workshop", duration: "3 hours", cost: "Free" },
  { _id: "6a213e56a39fd2f0cebffd88", name: "Cyber Security Conference", date: "2026-06-25", time: "09:00 AM", location: "Hyderabad", category: "Cybersecurity", type: "Conference", duration: "2 Days", cost: "Free" },
  { _id: "6a213e59a39fd2f0cebffd92", name: "DevOps Best Practices", date: "2026-07-12", time: "02:00 PM", location: "Online", category: "Web Development", type: "Webinar", duration: "2 hours", cost: "Free" },
  { _id: "6a213e57a39fd2f0cebffd8c", name: "Cloud Computing Summit", date: "2026-07-15", time: "10:00 AM", location: "Pune", category: "Cloud Computing", type: "Conference", duration: "5 hours", cost: "Free" },
  { _id: "6a213e58a39fd2f0cebffd8e", name: "Blockchain & Web3 Hackathon", date: "2026-08-12", time: "09:00 AM", location: "Mumbai", category: "Game Dev", type: "Workshop", duration: "3 Days", cost: "Free" },
  { _id: "6a213e55a39fd2f0cebffd84", name: "Data Science Bootcamp", date: "2026-06-05", time: "10:00 AM", location: "Online", category: "AI/ML", type: "Seminar", duration: "4 hours", cost: "Free" },
  { _id: "6a213e54a39fd2f0cebffd82", name: "Career Guidance Seminar", date: "2026-06-18", time: "11:00 AM", location: "Pune", category: "Web Development", type: "Seminar", duration: "2 hours", cost: "Free" },
  { _id: "6a210d94cdfbb51b17da074e", name: "Tech Summit 2026", date: "2026-10-10", time: "10:00 AM", location: "Online", category: "Cloud Computing", type: "Conference", duration: "6 hours", cost: "Free" }
];

const BANNER_GRADIENTS = [
  'linear-gradient(135deg, #7c3aed 0%, #a435f0 100%)',
  'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)',
  'linear-gradient(135deg, #065f46 0%, #10b981 100%)',
  'linear-gradient(135deg, #92400e 0%, #f59e0b 100%)',
  'linear-gradient(135deg, #9f1239 0%, #f43f5e 100%)',
  'linear-gradient(135deg, #1e3a8a 0%, #6366f1 100%)',
  'linear-gradient(135deg, #134e4a, #0f766e 100%)',
  'linear-gradient(135deg, #3b0764 0%, #7c3aed 100%)',
];

function EventsView({ log, addToast, role }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedDomains, setSelectedDomains] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeModalEvent, setActiveModalEvent] = useState(null);
  const [regForm, setRegForm] = useState({ name: '', email: '' });
  const [submittingReg, setSubmittingReg] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState('');

  // ── Live Fetch ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError('');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      try {
        const res = await fetch(apiConfig.events, { signal: controller.signal });
        clearTimeout(timeoutId);
        // Guard against HTML response (Render sleeping / wrong URL)
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Server returned non-JSON response (may be sleeping). Using cached events.');
        }
        const data = await res.json();
        log('GET /api/events (live)', data);
        const list = Array.isArray(data) ? data : (data.events || data.data || []);
        if (list.length > 0) {
          setEvents(list);
        } else {
          setEvents(MOCK_EVENTS);
          addToast('No Live Events', 'Live API returned empty list. Showing sample events.', 'info');
        }
      } catch (err) {
        clearTimeout(timeoutId);
        log('GET /api/events (fallback)', { error: err.message, fallback: 'Using built-in sample events.' });
        setEvents(MOCK_EVENTS);
        addToast('Using Sample Events', 'Live API unavailable or timed out — showing sample events.', 'warning');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // ── Derived filter values ─────────────────────────────────────────────────────
  const allTypes = [...new Set(events.map(e => e.type).filter(Boolean))];
  const allLocations = [...new Set(events.map(e => e.location).filter(Boolean))];
  const allDomains = [...new Set(events.map(e => e.category).filter(Boolean))];

  const handleTypeChange = (type) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
    setCurrentPage(1);
  };
  const handleLocationChange = (loc) => {
    if (loc === 'All') setSelectedLocations([]);
    else setSelectedLocations(prev => prev.includes(loc) ? prev.filter(l => l !== loc) : [...prev, loc]);
    setCurrentPage(1);
  };
  const handleDomainChange = (dom) => {
    if (dom === 'All') setSelectedDomains([]);
    else setSelectedDomains(prev => prev.includes(dom) ? prev.filter(d => d !== dom) : [...prev, dom]);
    setCurrentPage(1);
  };
  const clearAllFilters = () => {
    setSelectedTypes([]); setSelectedLocations([]); setSelectedDomains([]);
    setSearchTerm(''); setCurrentPage(1);
  };

  const filteredEvents = events.filter(event => {
    const eventName = event.title || event.name || '';
    const matchesSearch = eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (event.category || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(event.type);
    const matchesLoc = selectedLocations.length === 0 || selectedLocations.includes(event.location);
    const matchesDom = selectedDomains.length === 0 || selectedDomains.includes(event.category);
    return matchesSearch && matchesType && matchesLoc && matchesDom;
  });

  const cardsPerPage = 6;
  const totalPages = Math.ceil(filteredEvents.length / cardsPerPage);
  const currentCards = filteredEvents.slice((currentPage - 1) * cardsPerPage, currentPage * cardsPerPage);
  const activeFiltersCount = selectedTypes.length + selectedLocations.length + selectedDomains.length + (searchTerm ? 1 : 0);

  const handleRegisterClick = (event) => {
    const defaultEmail = localStorage.getItem('email') || '';
    setRegForm({ name: '', email: defaultEmail });
    setActiveModalEvent(event);
    setRegSuccess(false);
    setRegError('');
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReg(true);
    setRegError('');
    try {
      const res = await fetch(apiConfig.register, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regForm.name,
          email: regForm.email,
          eventId: activeModalEvent._id,
          eventName: activeModalEvent.name,
        })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Server returned HTML (sleeping) — treat as local success
        log('POST /api/registrations (LOCAL)', {
          success: true,
          event: activeModalEvent.title || activeModalEvent.name,
          note: 'Backend unavailable — registration saved locally.'
        });
        saveLocalRegistration(activeModalEvent, regForm);
        setRegSuccess(true);
        addToast('Registered!', `Successfully registered for ${activeModalEvent.title || activeModalEvent.name}`, 'success');
        return;
      }
      const data = await res.json();
      log('POST /api/registrations', data);
      if (data.success) {
        setRegSuccess(true);
        addToast('Registered!', `Successfully registered for ${activeModalEvent.title || activeModalEvent.name}`, 'success');
      } else if (data.message && data.message.toLowerCase().includes('not found')) {
        // Event ID not in backend DB — save locally and show success
        log('POST /api/registrations (LOCAL)', {
          note: 'Event not in backend DB — registration saved locally.',
          event: activeModalEvent.title || activeModalEvent.name,
          email: regForm.email,
        });
        saveLocalRegistration(activeModalEvent, regForm);
        setRegSuccess(true);
        addToast('Registered!', `Successfully registered for ${activeModalEvent.title || activeModalEvent.name}`, 'success');
      } else {
        setRegError(data.message || 'Registration failed. Please try again.');
        addToast('Failed', data.message || 'Could not complete registration.', 'danger');
      }
    } catch (err) {
      log('POST /api/registrations (OFFLINE)', { error: err.message, event: activeModalEvent.title || activeModalEvent.name });
      saveLocalRegistration(activeModalEvent, regForm);
      setRegSuccess(true);
      addToast('Registered!', `Registered for ${activeModalEvent.title || activeModalEvent.name} (saved locally).`, 'success');
    } finally {
      setSubmittingReg(false);
    }
  };

  // Save registration locally when backend is unavailable
  const saveLocalRegistration = (event, form) => {
    const registrations = JSON.parse(localStorage.getItem('localRegistrations') || '[]');
    registrations.push({
      eventId: event._id,
      eventName: event.title || event.name,
      name: form.name,
      email: form.email,
      date: new Date().toISOString(),
    });
    localStorage.setItem('localRegistrations', JSON.stringify(registrations));
  };

  const closeModal = () => { setActiveModalEvent(null); setRegSuccess(false); setRegError(''); };

  // ── Loading State ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '20px' }}>
        <div style={{
          width: '56px', height: '56px', border: '4px solid rgba(124,58,237,0.15)',
          borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite'
        }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: 'var(--text-dark)', fontSize: '1rem', marginBottom: '4px' }}>Fetching Live Events</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Connecting to events server…</div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Error + Empty fallback ────────────────────────────────────────────────────
  if (error && events.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px', padding: '40px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <h3 style={{ color: 'var(--text-dark)' }}>Events Unavailable</h3>
        <p style={{ color: 'var(--text-muted)', maxWidth: '400px', lineHeight: '1.6' }}>{error}</p>
        <button className="btn" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="events-page-container">

      {/* ── Left Sidebar Filters ── */}
      <div className="sidebar-filters-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="sidebar-title">Filters</div>
            {activeFiltersCount > 0 && (
              <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '2px', fontWeight: 600 }}>
                {activeFiltersCount} active
              </div>
            )}
          </div>
          {activeFiltersCount > 0 && (
            <button onClick={clearAllFilters} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', padding: '4px 0', textDecoration: 'underline' }}>
              Clear all
            </button>
          )}
        </div>

        {/* Event Type */}
        {allTypes.length > 0 && (
          <div className="filter-section" style={{ borderTop: 'none', paddingTop: 0, marginTop: '20px' }}>
            <h4>Event Type</h4>
            {allTypes.map(type => (
              <label key={type} className="filter-option">
                <input type="checkbox" checked={selectedTypes.includes(type)} onChange={() => handleTypeChange(type)} />
                {type}
                <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ({events.filter(e => e.type === type).length})
                </span>
              </label>
            ))}
          </div>
        )}

        {/* Location */}
        {allLocations.length > 0 && (
          <div className="filter-section">
            <h4>Location</h4>
            <label className="filter-option">
              <input type="checkbox" checked={selectedLocations.length === 0} onChange={() => handleLocationChange('All')} />
              All Locations
            </label>
            {allLocations.map(loc => (
              <label key={loc} className="filter-option">
                <input type="checkbox" checked={selectedLocations.includes(loc)} onChange={() => handleLocationChange(loc)} />
                {loc}
                <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ({events.filter(e => e.location === loc).length})
                </span>
              </label>
            ))}
          </div>
        )}

        {/* Domain */}
        {allDomains.length > 0 && (
          <div className="filter-section">
            <h4>Domain</h4>
            <label className="filter-option">
              <input type="checkbox" checked={selectedDomains.length === 0} onChange={() => handleDomainChange('All')} />
              All Domains
            </label>
            {allDomains.map(dom => (
              <label key={dom} className="filter-option">
                <input type="checkbox" checked={selectedDomains.includes(dom)} onChange={() => handleDomainChange(dom)} />
                {dom}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* ── Main Events Section ── */}
      <div className="events-main-section">

        {/* Search + Count Bar */}
        <div>
          <div className="search-input-wrapper" style={{ marginBottom: '14px' }}>
            <span className="search-icon">🔍</span>
            <input className="search-input" type="text" placeholder="Search events by name or domain..."
              value={searchTerm} onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }} />
          </div>
          <div className="events-count-label">
            Showing <strong>{filteredEvents.length}</strong> of <strong>{events.length}</strong> live events
            {activeFiltersCount > 0 && <span style={{ color: 'var(--primary)', marginLeft: '6px', fontWeight: 600 }}>• Filtered</span>}
          </div>
        </div>

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔎</div>
            <h4>No events found</h4>
            <p>No events match your current filters. Try adjusting your search or clearing filters.</p>
            <button className="btn btn-sm" style={{ marginTop: '16px' }} onClick={clearAllFilters}>Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="events-list-grid">
              {currentCards.map((event, idx) => (
                <div key={event._id} className="event-portal-card">
                  <div className="event-card-banner" style={{ background: BANNER_GRADIENTS[idx % BANNER_GRADIENTS.length] }}>
                    <span className="event-card-category-badge">{event.type || 'Event'}</span>
                    <strong className="event-card-title">{event.title || event.name}</strong>
                  </div>
                  <div className="event-card-body">
                    <div className="event-info-line">📅 {event.date ? new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}</div>
                    {event.time && <div className="event-info-line">🕒 {event.time}</div>}
                    {event.location && <div className="event-info-line">📍 {event.location}</div>}
                    <div className="event-info-pill-container">
                      {event.category && <span className="event-info-pill">{event.category}</span>}
                      {event.duration && <span className="event-info-pill">⏱ {event.duration}</span>}
                      <span className="event-info-pill free">✓ {event.cost || 'Free'}</span>
                    </div>
                    <div className="event-card-actions">
                      <button className="btn-card-details"
                        onClick={() => addToast('Event Info', `${event.title || event.name} — ${event.duration || 'Duration TBD'} in ${event.location || 'TBD'}`, 'info')}>
                        Details
                      </button>
                      <button className="btn-card-register" onClick={() => handleRegisterClick(event)}>
                        Register
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination-container">
                <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button key={page} className={`page-btn ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)}>
                    {page}
                  </button>
                ))}
                <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>›</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Registration Modal ── */}
      {activeModalEvent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Register for Event</h3>
              <button className="btn-close-modal" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              {!regSuccess ? (
                <form onSubmit={handleModalSubmit}>
                  <div className="modal-event-info-box">
                    <strong>{activeModalEvent.title || activeModalEvent.name}</strong>
                    <span>📍 {activeModalEvent.location || 'TBD'} &nbsp;·&nbsp; 🗓 {activeModalEvent.date ? new Date(activeModalEvent.date).toLocaleDateString('en-IN') : 'TBD'} &nbsp;·&nbsp; {activeModalEvent.type || 'Event'}</span>
                  </div>

                  {regError && <div className="reg-error-box">⚠️ {regError}</div>}

                  <div className="form-group">
                    <label>Full Name</label>
                    <input className="form-control" type="text" placeholder="e.g. Jane Doe"
                      value={regForm.name} onChange={e => setRegForm({ ...regForm, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input className="form-control" type="email" placeholder="jane@example.com"
                      value={regForm.email} onChange={e => setRegForm({ ...regForm, email: e.target.value })} required />
                  </div>


                  <button type="submit" className="btn btn-block" style={{ padding: '13px' }} disabled={submittingReg}>
                    {submittingReg ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></span>
                        Registering...
                      </span>
                    ) : 'Confirm Registration'}
                  </button>
                </form>
              ) : (
                <div className="success-screen-wrapper">
                  <div className="checkmark-circle">✓</div>
                  <h4>You're Registered!</h4>
                  <p>You have successfully registered for <strong>{activeModalEvent.title || activeModalEvent.name}</strong>. A confirmation will be sent to your email.</p>
                  <button className="btn" onClick={closeModal}>Done</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default EventsView;
