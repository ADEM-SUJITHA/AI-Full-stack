import React from 'react';

const EventCalendarSection = () => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysInMonth = 30; // June 2026 has 30 days
  const eventDates = [5, 10, 15, 20, 25]; // Example dates with events

  return (
    <section className='calendar-section'>
      <h2>Event Calendar</h2>
      <div className='calendar-header'>
        {days.map(day => (
          <div key={day} className='calendar-day-header'>
            {day}
          </div>
        ))}
      </div>
      <div className='calendar-grid'>
        {/* Empty cells for days before the 1st */}
        {/* Assuming June 1, 2026 is a Monday (index 1) */}
        {Array.from({ length: 1 }, (_, i) => (
          <div key={i} className='calendar-day empty'></div>
        ))}
        {/* Days of the month */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const isEventDay = eventDates.includes(day);
          return (
            <div
              key={day}
              className={`calendar-day ${isEventDay ? 'event-day' : ''}`}
              onClick={() => alert(`Events on June ${day}, 2026`)}
            >
              <span className='day-number'>{day}</span>
              {isEventDay && <span className='event-dot'></span>}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default EventCalendarSection;
