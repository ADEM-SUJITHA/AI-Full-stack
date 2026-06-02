import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { eventsData } from '../../../data/eventsData';
import EventRegistrationModal from './EventRegistrationModal';

const EventDetailsPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [showModal, setShowModal] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Get event data from route state or find it in eventsData
  let event = location.state?.event;
  if (!event) {
    event = eventsData.find(e => e.id === parseInt(eventId));
  }

  if (!event) {
    return (
      <div className='event-details-page'>
        <div className='page-container'>
          <div className='error-state'>
            <h1>Event Not Found</h1>
            <p>The event you're looking for doesn't exist.</p>
            <button className='btn-back' onClick={() => navigate('/events')}>
              ← Back to Events
            </button>
          </div>
        </div>
      </div>
    );
  }

  const seatsLeft = event.seats - event.registered;

  const handleRegisterClick = () => {
    setShowModal(true);
  };

  const handleConfirmRegistration = () => {
    setShowModal(false);
    setShowConfirmation(true);
    setTimeout(() => {
      setShowConfirmation(false);
      navigate('/events');
    }, 3000);
  };

  return (
    <div className='event-details-page'>
      <div className='page-container'>
        {/* Back Button */}
        <button className='btn-back-link' onClick={() => navigate('/events')}>
          ← Back to Events
        </button>

        {/* Hero Section */}
        <section className='event-hero'>
          <img src={event.image} alt={event.title} className='event-hero-image' />
          <div className='event-hero-overlay'>
            <div className='event-hero-content'>
              <div className='event-badge-large'>{event.category}</div>
              <h1>{event.title}</h1>
              <p className='event-subtitle'>By {event.instructor}</p>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <div className='event-details-content'>
          {/* Sidebar - Quick Info */}
          <aside className='event-sidebar'>
            <div className='quick-info-card'>
              <h3>Event Details</h3>
              
              <div className='info-item'>
                <span className='info-label'>📅 Date</span>
                <span className='info-value'>{event.date}</span>
              </div>

              <div className='info-item'>
                <span className='info-label'>🕐 Time</span>
                <span className='info-value'>{event.time}</span>
              </div>

              <div className='info-item'>
                <span className='info-label'>⏱️ Duration</span>
                <span className='info-value'>{event.duration}</span>
              </div>

              <div className='info-item'>
                <span className='info-label'>📍 Location</span>
                <span className='info-value'>{event.location}</span>
              </div>

              <div className='info-item'>
                <span className='info-label'>🏷️ Category</span>
                <span className='info-value'>{event.category}</span>
              </div>

              <div className='info-item'>
                <span className='info-label'>🎯 Type</span>
                <span className='info-value'>{event.type}</span>
              </div>

              <div className='seats-info'>
                <div className='seats-available'>
                  <strong>{seatsLeft} Seats Available</strong>
                  <small>{event.registered} of {event.seats} registered</small>
                </div>
                <div className='seats-progress'>
                  <div className='progress-bar'>
                    <div 
                      className='progress-fill' 
                      style={{ width: `${(event.registered / event.seats) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <button 
                className='btn-register-large'
                onClick={handleRegisterClick}
                disabled={seatsLeft === 0}
              >
                {seatsLeft === 0 ? '❌ Sold Out' : '✓ Register Now'}
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className='event-main-content'>
            {/* Description */}
            <section className='content-section'>
              <h2>About This Event</h2>
              <p className='event-full-description'>{event.description}</p>
            </section>

            {/* Learning Objectives */}
            <section className='content-section'>
              <h2>Learning Objectives</h2>
              <div className='objectives-list'>
                {event.objectives.map((objective, idx) => (
                  <div key={idx} className='objective-item'>
                    <div className='objective-icon'>✓</div>
                    <div className='objective-text'>{objective}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Career Roles */}
            <section className='content-section'>
              <h2>Ideal For These Roles</h2>
              <div className='roles-grid'>
                {event.roles.map((role, idx) => (
                  <div key={idx} className='role-card'>
                    <div className='role-icon'>👤</div>
                    <div className='role-name'>{role}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Instructor Info */}
            <section className='content-section'>
              <h2>About the Instructor</h2>
              <div className='instructor-card'>
                <div className='instructor-avatar'>👨‍🏫</div>
                <div className='instructor-info'>
                  <h3>{event.instructor}</h3>
                  <p>Expert instructor with extensive industry experience in {event.type}. Passionate about teaching and mentoring aspiring professionals.</p>
                </div>
              </div>
            </section>

            {/* Event Stats */}
            <section className='content-section'>
              <h2>Event Statistics</h2>
              <div className='stats-grid'>
                <div className='stat-card'>
                  <div className='stat-number'>{event.registered}</div>
                  <div className='stat-label'>Registered</div>
                </div>
                <div className='stat-card'>
                  <div className='stat-number'>{seatsLeft}</div>
                  <div className='stat-label'>Seats Left</div>
                </div>
                <div className='stat-card'>
                  <div className='stat-number'>{Math.round((event.registered / event.seats) * 100)}%</div>
                  <div className='stat-label'>Filled</div>
                </div>
              </div>
            </section>
          </main>
        </div>

        {/* CTA Section */}
        <section className='event-cta-section'>
          <div className='cta-content'>
            <h2>Ready to Join?</h2>
            <p>Secure your spot now and don't miss out on this amazing learning opportunity!</p>
            <button 
              className='btn-cta-register'
              onClick={handleRegisterClick}
              disabled={seatsLeft === 0}
            >
              {seatsLeft === 0 ? 'Event Full' : 'Register Now'}
            </button>
          </div>
        </section>
      </div>

      {/* Modals */}
      {showModal && (
        <EventRegistrationModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirmRegistration}
          event={event}
        />
      )}

      {showConfirmation && (
        <div className='registration-confirmation'>
          <div className='confirmation-content'>
            <div className='confirmation-icon'>✓</div>
            <h2>Registration Successful!</h2>
            <p>You have successfully registered for <strong>{event.title}</strong>.</p>
            <p className='confirmation-details'>
              You will receive a confirmation email with event details.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetailsPage;
