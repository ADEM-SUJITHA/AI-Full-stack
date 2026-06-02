import React from 'react';
import EventCard from './EventCard';

const EventGrid = ({ events, onRegisterClick, isLoading }) => {
  if (isLoading) {
    return (
      <div className='events-grid-container'>
        <div className='loading-skeleton'>
          {[...Array(4)].map((_, i) => (
            <div key={i} className='event-card-skeleton'></div>
          ))}
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className='events-grid-container'>
        <div className='no-events'>
          <div className='no-events-icon'>🔍</div>
          <h3>No Events Found</h3>
          <p>Try adjusting your filters or search criteria</p>
        </div>
      </div>
    );
  }

  return (
    <div className='events-grid-container'>
      <div className='events-grid'>
        {events.map(event => (
          <EventCard 
            key={event.id} 
            event={event} 
            onRegisterClick={onRegisterClick}
          />
        ))}
      </div>
    </div>
  );
};

export default EventGrid;
