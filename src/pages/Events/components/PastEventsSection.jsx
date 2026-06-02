import React from 'react';
import EventCard from './EventCard';

const pastEvents = [
  {
    id: 9,
    title: 'Introduction to Web3',
    instructor: 'Chris Evans',
    date: 'May 20, 2026',
    duration: '2 hours',
    type: 'Online',
    image: 'https://via.placeholder.com/400x250/6c757d/ffffff?text=Web3+Introduction+Blockchain',
    recordingUrl: '#',
    highlights: ['Basics of blockchain', 'Smart contracts', 'DApps'],
  },
  {
    id: 10,
    title: 'Advanced CSS Animations',
    instructor: 'Sophie Martin',
    date: 'May 25, 2026',
    duration: '3 hours',
    type: 'Offline',
    image: 'https://via.placeholder.com/400x250/343a40/ffffff?text=CSS+Animations+Web+Design',
    recordingUrl: '#',
    highlights: ['Keyframes', 'Transitions', 'Performance tips'],
  },
];

const PastEventsSection = ({ searchTerm }) => {
  // Filter events based on search term
  const filteredEvents = pastEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className='past-events-section'>
      <h2>Past Events</h2>
      {searchTerm && (
        <p className='search-info'>Showing results for "{searchTerm}"</p>
      )}
      <div className='events-grid'>
        {filteredEvents.length > 0 ? (
          filteredEvents.map(event => (
            <div key={event.id} className='event-card past'>
              <img src={event.image} alt={event.title} className='event-image' />
              <div className='event-content'>
                <h3>{event.title}</h3>
                <p className='event-instructor'>By {event.instructor}</p>
                <div className='event-details'>
                  <span>{event.date}</span>
                  <span>{event.duration}</span>
                  <span>{event.type}</span>
                </div>
                <div className='event-highlights'>
                  <h4>Highlights:</h4>
                  <ul>
                    {event.highlights.map((highlight, idx) => (
                      <li key={idx}>{highlight}</li>
                    ))}
                  </ul>
                </div>
                <button 
                  className='btn-watch' 
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Playing recording...');
                  }}
                >
                  Watch Recording
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className='no-results'>No past events found matching your search.</p>
        )}
      </div>
    </section>
  );
};

export default PastEventsSection;
