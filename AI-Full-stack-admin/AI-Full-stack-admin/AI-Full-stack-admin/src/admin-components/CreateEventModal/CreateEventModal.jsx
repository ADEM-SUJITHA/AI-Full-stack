import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

function CreateEventModal({
  showCreateEventModal,
  setShowCreateEventModal,
  newEventTitle, setNewEventTitle,
  newEventDate, setNewEventDate,
  newEventTime, setNewEventTime,
  newEventLocation, setNewEventLocation,
  newEventCapacity, setNewEventCapacity,
  newEventDescription, setNewEventDescription,
  createEventError,
  handleCreateEvent
}) {
  if (!showCreateEventModal) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: '540px' }}>
        <div className="modal-header">
          <h2>Create New Event</h2>
          <button className="close-modal-btn" onClick={() => setShowCreateEventModal(false)}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleCreateEvent} className="modal-form">
          {createEventError && (
            <div className="modal-error-message">
              <AlertTriangle size={16} />
              <span>{createEventError}</span>
            </div>
          )}

          <div className="input-group">
            <label htmlFor="eventTitle">Event Title *</label>
            <input
              type="text"
              id="eventTitle"
              placeholder="e.g. Annual Tech Fest"
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label htmlFor="eventDate">Date *</label>
              <input
                type="date"
                id="eventDate"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                required
              />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label htmlFor="eventTime">Time *</label>
              <input
                type="time"
                id="eventTime"
                value={newEventTime}
                onChange={(e) => setNewEventTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="eventLocation">Location *</label>
            <input
              type="text"
              id="eventLocation"
              placeholder="e.g. Main Auditorium"
              value={newEventLocation}
              onChange={(e) => setNewEventLocation(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="eventCapacity">Capacity (optional)</label>
            <input
              type="number"
              id="eventCapacity"
              placeholder="e.g. 200"
              value={newEventCapacity}
              onChange={(e) => setNewEventCapacity(e.target.value)}
              min="1"
            />
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label htmlFor="eventDesc">Description (optional)</label>
            <textarea
              id="eventDesc"
              placeholder="Brief description of the event..."
              value={newEventDescription}
              onChange={(e) => setNewEventDescription(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="modal-btn cancel-btn"
              onClick={() => setShowCreateEventModal(false)}
            >
              Cancel
            </button>
            <button type="submit" className="modal-btn submit-btn">
              Create Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateEventModal;
