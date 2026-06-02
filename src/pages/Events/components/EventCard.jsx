import React from 'react';
import { useNavigate } from 'react-router-dom';

const EventCard = ({ event, onRegisterClick }) => {
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    if (onRegisterClick) {
      onRegisterClick(event);
    }
  };

  const handleViewDetails = () => {
    navigate(`/event/${event.id}`, { state: { event } });
  };

  const seatsLeft = event.seats - event.registered;
  const percentageFilled = ((event.registered / event.seats) * 100);

  return (
    <div className='event-card'>
      <div className='event-card-image-wrapper'>
        <img src={event.image} alt={event.title} className='event-image' />
        <div className='event-badge'>{event.category}</div>
        <div className={`event-status-badge ${event.status}`}>
          {event.status === 'live' ? '🔴 Live' : event.status === 'upcoming' ? '📅 Upcoming' : '✓ Past'}
        </div>
        <div className='event-seats-badge'>{seatsLeft} seats</div>
      </div>
      
      <div className='event-content'>
        <h3 className='event-title'>{event.title}</h3>
        <p className='event-description'>{event.description}</p>
        
        <div className='event-meta'>
          <div className='meta-item'>
            <span className='meta-label'>📅 Date:</span>
            <span className='meta-value'>{event.date}</span>
          </div>
          <div className='meta-item'>
            <span className='meta-label'>🕐 Time:</span>
            <span className='meta-value'>{event.time}</span>
          </div>
          <div className='meta-item'>
            <span className='meta-label'>📍 Location:</span>
            <span className='meta-value'>{event.location}</span>
          </div>
          <div className='meta-item'>
            <span className='meta-label'>⏱️ Duration:</span>
            <span className='meta-value'>{event.duration}</span>
          </div>
          <div className='meta-item'>
            <span className='meta-label'>👤 Instructor:</span>
            <span className='meta-value'>{event.instructor}</span>
          </div>
        </div>

        <div className='event-seats-info'>
          <div className='seats-text'>
            {event.registered} / {event.seats} registered
          </div>
          <div className='seats-bar'>
            <div className='seats-fill' style={{ width: `${percentageFilled}%` }}></div>
          </div>
        </div>

        <div className='event-card-actions'>
          <button 
            className='btn-view-details' 
            onClick={handleViewDetails}
          >
            View Details →
          </button>
          <button 
            className='btn-register' 
            onClick={handleRegister}
            disabled={seatsLeft === 0 || event.status === 'past'}
          >
            {seatsLeft === 0 ? 'Sold Out' : event.status === 'past' ? 'Event Ended' : 'Register'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
