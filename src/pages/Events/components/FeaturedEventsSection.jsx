import React from 'react';
import EventCard from './EventCard';

const featuredEvents = [
  {
    id: 1,
    title: 'React.js Workshop: Building Modern UIs',
    instructor: 'Alex Johnson',
    date: 'Jun 15, 2026',
    time: '10:00 AM',
    duration: '3 hours',
    type: 'Online',
    seats: 50,
    image: 'https://via.placeholder.com/400x250/007bff/ffffff?text=React+Workshop+Coding+Laptop',
  },
  {
    id: 2,
    title: 'Data Science Bootcamp: Python & ML',
    instructor: 'Dr. Maria Garcia',
    date: 'Jun 20, 2026',
    time: '2:00 PM',
    duration: '6 hours',
    type: 'Offline',
    seats: 30,
    image: 'https://via.placeholder.com/400x250/28a745/ffffff?text=Data+Science+Bootcamp+Analytics+Dashboard',
  },
  {
    id: 3,
    title: 'AI Ethics Panel Discussion',
    instructor: 'Prof. David Lee',
    date: 'Jun 25, 2026',
    time: '5:00 PM',
    duration: '2 hours',
    type: 'Online',
    seats: 100,
    image: 'https://via.placeholder.com/400x250/ffc107/000000?text=AI+Ethics+Panel+Neural+Network',
  },
];

const FeaturedEventsSection = ({ onRegisterClick, searchTerm }) => {
  // Filter events based on search term
  const filteredEvents = featuredEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section className='featured-events-section'>
      <h2>Featured Events</h2>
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

export default FeaturedEventsSection;
