import React from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import HeroSection from './components/HeroSection';
import CategoriesSection from './components/CategoriesSection';
import FeaturedEventsSection from './components/FeaturedEventsSection';
import UpcomingEventsSection from './components/UpcomingEventsSection';
import LiveEventsSection from './components/LiveEventsSection';
import EventCalendarSection from './components/EventCalendarSection';
import SpeakersSection from './components/SpeakersSection';
import PastEventsSection from './components/PastEventsSection';
import EventRegistrationModal from './components/EventRegistrationModal';

const EventsPage = () => {
  const [showModal, setShowModal] = React.useState(false);
  const [showConfirmation, setShowConfirmation] = React.useState(false);
  const [selectedEvent, setSelectedEvent] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState('');

  const handleRegisterClick = (event) => {
    setSelectedEvent(event);
    setShowModal(true);
  };

  const handleJoinNowClick = (event) => {
    setSelectedEvent(event);
    setShowModal(true);
  };

  const handleConfirmRegistration = () => {
    setShowModal(false);
    setShowConfirmation(true);
    
    // Auto-dismiss confirmation after 3 seconds
    setTimeout(() => {
      setShowConfirmation(false);
    }, 3000);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleBrowseEvents = () => {
    setSearchTerm('');
    // In a real app, this might scroll to events section
    alert('Showing all events');
  };

  return (
    <div>
      <Navbar />
      <main>
        <HeroSection 
          onRegisterClick={() => setShowModal(true)} 
          onSearch={handleSearch}
          onBrowseEvents={handleBrowseEvents}
        />
        <CategoriesSection />
        <FeaturedEventsSection 
          onRegisterClick={handleRegisterClick}
          searchTerm={searchTerm}
        />
        <UpcomingEventsSection 
          onRegisterClick={handleRegisterClick}
          searchTerm={searchTerm}
        />
        <LiveEventsSection 
          onJoinNowClick={handleJoinNowClick}
          searchTerm={searchTerm}
        />
        <EventCalendarSection />
        <SpeakersSection />
        <PastEventsSection 
          searchTerm={searchTerm}
        />
      </main>
      <Footer />
      {showModal && (
        <EventRegistrationModal 
          isOpen={showModal} 
          onClose={() => setShowModal(false)} 
          onConfirm={handleConfirmRegistration}
          event={selectedEvent}
        />
      )}
      {showConfirmation && (
        <div className='registration-confirmation'>
          <div className='confirmation-content'>
            <h2>Registration Successful!</h2>
            <p>You have successfully registered for {selectedEvent?.title || 'the event'}.</p>
            <button className='btn-confirm-ok' onClick={() => setShowConfirmation(false)}>
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
