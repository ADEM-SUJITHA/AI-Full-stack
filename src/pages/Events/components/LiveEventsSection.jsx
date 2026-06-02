import React from 'react';
import EventCard from './EventCard';

const liveEvents = [
  {
    id: 7,
    title: 'Live Q&A: Career Advice for Developers',
    instructor: 'Mike Roberts',
    date: 'Jun 2, 2026',
    time: '3:00 PM',
    duration: 'Ongoing',
    type: 'Online',
    seats: 'Unlimited',
    image: 'https://via.placeholder.com/400x250/20c997/ffffff?text=Live+Q%26A+Career+Development',
    participants: 124,
  },
  {
    id: 8,
    title: 'Hackathon Kickoff: Build in 24 Hours',
    instructor: 'Hackathon Org Team',
    date: 'Jun 2, 2026',
    time: '1:00 PM',
    duration: 'Ongoing',
    type: 'Offline',
    seats: 50,
    image: 'https://via.placeholder.com/400x250/e83e8c/ffffff?text=Hackathon+Web+Development+Event',
    participants: 87,
  },
];

const LiveEventsSection = ({ onJoinNowClick, searchTerm }) => {
  // Filter events based on search term
  const filteredEvents = liveEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className='live-events-section'>
      <h2>Live Events</h2>
      {searchTerm && (
        <p className='search-info'>Showing results for "{searchTerm}"</p>
      )}
      <div className='events-grid'>
        {filteredEvents.length > 0 ? (
          filteredEvents.map(event => (
            <div key={event.id} className='event-card live'>
              <img src={event.image} alt={event.title} className='event-image' />
              <div className='event-content'>
                <span className='live-badge'>LIVE</span>
                <h3>{event.title}</h3>
                <p className='event-instructor'>By {event.instructor}</p>
                <div className='event-details'>
                  <span>{event.date}</span>
                  <span>{event.time}</span>
                  <span>{event.duration}</span>
                  <span>{event.type}</span>
                  <span>{event.seats} seats</span>
                  <span>{event.participants} participants</span>
                </div>
                <button className='btn-join' onClick={() => onJoinNowClick(event)}>
                  Join Now
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className='no-results'>No live events found matching your search.</p>
        )}
      </div>
    </section>
  );
};

export default LiveEventsSection;
