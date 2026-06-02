import React from 'react';
import { eventCategories, eventLocations, eventTypes } from '../../../data/eventsData';

const EventSidebar = ({ 
  selectedCategory, 
  selectedLocation, 
  selectedType,
  onCategoryChange, 
  onLocationChange, 
  onTypeChange,
  onClearFilters 
}) => {
  return (
    <aside className='events-sidebar'>
      <div className='sidebar-header'>
        <h3>Filters</h3>
        <button className='btn-clear-filters' onClick={onClearFilters}>
          Clear All
        </button>
      </div>

      {/* Event Type Filter */}
      <div className='filter-group'>
        <h4>Event Type</h4>
        <div className='filter-options'>
          {eventCategories.map(category => (
            <label key={category.id} className='filter-option'>
              <input
                type='checkbox'
                checked={selectedCategory === category.name}
                onChange={() => onCategoryChange(
                  selectedCategory === category.name ? '' : category.name
                )}
              />
              <span>{category.name}</span>
              <span className='count'>({category.count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Location Filter */}
      <div className='filter-group'>
        <h4>Location</h4>
        <div className='filter-options'>
          {eventLocations.map((location, idx) => (
            <label key={idx} className='filter-option'>
              <input
                type='radio'
                name='location'
                checked={selectedLocation === location}
                onChange={() => onLocationChange(
                  selectedLocation === location ? 'All Locations' : location
                )}
              />
              <span>{location}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Event Domain/Type Filter */}
      <div className='filter-group'>
        <h4>Domain</h4>
        <div className='filter-options'>
          {eventTypes.map((type, idx) => (
            <label key={idx} className='filter-option'>
              <input
                type='radio'
                name='type'
                checked={selectedType === type}
                onChange={() => onTypeChange(
                  selectedType === type ? 'All Types' : type
                )}
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default EventSidebar;
