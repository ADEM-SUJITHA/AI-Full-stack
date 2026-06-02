import React from 'react';
import SearchBar from '../../../components/SearchBar';

const HeroSection = ({ onRegisterClick, onSearch, onBrowseEvents }) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const handleSearch = (term) => {
    setSearchTerm(term);
    if (onSearch) {
      onSearch(term);
    }
  };

  const handleBrowseClick = () => {
    if (onBrowseEvents) {
      onBrowseEvents();
    }
    // Clear search when browsing all events
    setSearchTerm('');
  };

  return (
    <section className='hero-section'>
      <div className='hero-content'>
        <h1>Learn, Connect & Grow Through Events</h1>
        <p>
          Discover workshops, webinars, hackathons, and live sessions designed to
          accelerate your learning journey.
        </p>
        <SearchBar 
          placeholder='Search events...' 
          onSearch={handleSearch}
        />
        <div className='hero-actions'>
          <button className='btn-primary' onClick={handleBrowseClick}>
            Browse Events
          </button>
          <button className='btn-secondary' onClick={onRegisterClick}>
            Host an Event
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
