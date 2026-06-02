import React from 'react';
import EventCard from './EventCard';

const upcomingEvents = [
  {
    id: 4,
    title: 'Full-Stack Development Marathon',
    instructor: 'Sam Wilson',
    date: 'Jul 5, 2026',
    time: '9:00 AM',
    duration: '12 hours',
    type: 'Offline',
    seats: 20,
    image: 'https://via.placeholder.com/400x250/17a2b8/ffffff?text=Full-Stack+Marathon+Coding+Laptop',
  },
  {
    id: 5,
    title: 'Machine Learning with TensorFlow',
    instructor: 'Dr. Lisa Chen',
    date: 'Jul 10, 2026',
    time: '11:00 AM',
    duration: '4 hours',
    type: 'Online',
    seats: 40,
    image: 'https://via.placeholder.com/400x250/6f42c1/ffffff?text=ML+TensorFlow+AI+Neural+Network',
  },
  {
    id: 6,
    title: 'UX Design Fundamentals',
    instructor: 'Emma Taylor',
    date: 'Jul 15, 2026',
    time: '1:00 PM',
    duration: '3 hours',
    type: 'Online',
    seats: 35,
    image: 'https://via.placeholder.com/400x250/fd7e14/ffffff?text=UX+Design+Wireframe+Prototyping',
  },
];

const UpcomingEventsSection = ({ onRegisterClick, searchTerm }) => {
  // Filter events based on search term
  const filteredEvents = upcomingEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className='upcoming-events-section'>
      <h2>Upcoming Events</h2>
      {searchTerm && (
        <p className='search-info'>Showing results for "{searchTerm}"</p>
      )}
      <div className='events-grid'>
        {filteredEvents.length > 0 ? (
          filteredEvents.map(event => (
            <EventCard key={event.id} event={event} onRegisterClick={onRegisterClick} />
          ))
        ) : (
          <p className='no-results'>No events found matching your search.</p>
        )}
      </div>
    </section>
  );
};

export default UpcomingEventsSection;
