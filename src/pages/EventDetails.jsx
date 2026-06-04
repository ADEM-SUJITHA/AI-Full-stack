import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { eventsData } from './Events';
import './EventDetails.css';

const EventDetails = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    college: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Find event based on ID
  const event = eventsData.find((item) => item.id === parseInt(id, 10));

  if (!event) {
    return (
      <div className="event-details-error section">
        <div className="container error-container">
          <h2>Event Not Found</h2>
          <p>We couldn't find the event you are looking for. It might have been moved or rescheduled.</p>
          <Link to="/events" className="btn btn-primary">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate that inputs are filled
    if (formData.fullName && formData.email && formData.phone && formData.college) {
      setIsSubmitted(true);
    }
  };

  return (
    <div className="event-details-page">
      {/* Event Banner */}
      <div className="event-banner-section">
        <div className="event-banner-overlay"></div>
        <img src={event.image} alt={event.name} className="event-banner-img" />
        <div className="container event-banner-content">
          <div className="event-badge">Upcoming Event</div>
          <h1 className="event-detail-title">{event.name}</h1>
          <p className="event-detail-date-time">
            📅 {event.date} | ⏱️ {event.time}
          </p>
        </div>
      </div>

      {/* Main Content & Registration Form */}
      <div className="event-info-section section">
        <div className="container event-info-container">
          {/* Left Side: Event Details */}
          <div className="event-main-content">
            <div className="info-card">
              <h2 className="info-card-title">Event Overview</h2>
              <p className="event-description-text">{event.desc}</p>
              <p className="event-description-long">
                SkillSphere is proud to present this sessions series to help students gain direct access to industry insights and hands-on guidance. During this live event, {event.speaker} will outline modern methodologies, direct workflows, and best practices. There will be an open Q&A session at the end for all registered attendees.
              </p>
            </div>
          </div>

          {/* Right Side: Registration Form */}
          <div className="event-sidebar">
            <div className="sidebar-card">
              {isSubmitted ? (
                <div className="registration-success-card">
                  <div className="success-icon">✔️</div>
                  <h3>Registration Successful</h3>
                  <p>
                    Thank you, <strong>{formData.fullName}</strong>! You have been successfully registered for the <strong>{event.name}</strong>.
                  </p>
                  <p className="success-subtext">
                    A confirmation ticket and session calendar invite have been sent to <strong>{formData.email}</strong>. See you there!
                  </p>
                  <Link to="/events" className="btn btn-outline success-back-btn">
                    Back to Events
                  </Link>
                </div>
              ) : (
                <div className="registration-form-container">
                  <h3 className="sidebar-title">Register for Event</h3>
                  <form onSubmit={handleSubmit} className="registration-form">
                    <div className="form-group">
                      <label htmlFor="fullName">Full Name</label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        placeholder="Your full name"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone">Phone Number</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="college">College Name</label>
                      <input
                        type="text"
                        id="college"
                        name="college"
                        placeholder="Your college or university"
                        value={formData.college}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary submit-registration-btn">
                      Submit Registration
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
