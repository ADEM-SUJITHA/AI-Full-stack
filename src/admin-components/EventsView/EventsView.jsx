import React from 'react';
import { Calendar, MapPin, Clock, Plus, Users } from 'lucide-react';

function EventsView({ events, setShowCreateEventModal, handleDeleteEvent, eventSearch, setEventSearch }) {

  const getStatus = (dateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(dateStr);
    eventDate.setHours(0, 0, 0, 0);
    if (eventDate.getTime() === today.getTime()) return 'ongoing';
    if (eventDate > today) return 'upcoming';
    return 'past';
  };

  const filtered = events.filter(e =>
    e.title.toLowerCase().includes(eventSearch.toLowerCase()) ||
    e.location.toLowerCase().includes(eventSearch.toLowerCase()) ||
    e.description.toLowerCase().includes(eventSearch.toLowerCase())
  );

  return (
    <div className="events-view-container">
      <header className="content-header">
        <div className="header-text">
          <h1>Events</h1>
          <p>Create and manage all registered events in the system.</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-label">Total Events</span>
            <span className="stat-value">{events.length}</span>
          </div>
        </div>
      </header>

      <div className="events-toolbar">
        <input
          type="text"
          className="events-search-bar"
          placeholder="Search by title, location or description..."
          value={eventSearch}
          onChange={(e) => setEventSearch(e.target.value)}
        />
        <button className="add-event-btn" onClick={() => setShowCreateEventModal(true)}>
          <Plus size={18} />
          Add Event
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Calendar size={48} className="empty-icon" />
          <h3>{events.length === 0 ? 'No events yet' : 'No matches found'}</h3>
          <p>{events.length === 0
            ? 'Click "Add Event" to create your first event.'
            : 'Try a different search keyword.'}
          </p>
        </div>
      ) : (
        <div className="events-grid">
          {filtered.map((event) => {
            const status = getStatus(event.date);
            return (
              <div key={event.id} className="event-card">
                <div className="event-card-header">
                  <h3 className="event-title">{event.title}</h3>
                  <button
                    className="event-delete-btn"
                    onClick={() => handleDeleteEvent(event.id, event.title)}
                  >
                    Delete
                  </button>
                </div>

                <div className="event-meta">
                  <div className="event-meta-item">
                    <Calendar size={14} />
                    <span>{new Date(event.date).toLocaleDateString('en-IN', {
                      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                    })}</span>
                  </div>
                  <div className="event-meta-item">
                    <Clock size={14} />
                    <span>{event.time}</span>
                  </div>
                  <div className="event-meta-item">
                    <MapPin size={14} />
                    <span>{event.location}</span>
                  </div>
                  {event.capacity && (
                    <div className="event-meta-item">
                      <Users size={14} />
                      <span>Capacity: {event.capacity}</span>
                    </div>
                  )}
                </div>

                {event.description && (
                  <p className="event-desc">{event.description}</p>
                )}

                <span className={`event-badge ${status}`}>
                  {status === 'upcoming' ? '⏳ Upcoming' : status === 'ongoing' ? '🟢 Today' : '✅ Completed'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default EventsView;
