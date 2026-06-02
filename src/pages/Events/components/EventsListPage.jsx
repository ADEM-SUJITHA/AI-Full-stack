import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { eventsData } from '../../../data/eventsData';
import EventSidebar from './EventSidebar';
import EventGrid from './EventGrid';
import Pagination from './Pagination';
import EventRegistrationModal from './EventRegistrationModal';

const ITEMS_PER_PAGE = 8;

const EventsListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get initial filter values from URL params
  const initialCategory = searchParams.get('category') || '';
  const initialLocation = searchParams.get('location') || 'All Locations';
  const initialType = searchParams.get('type') || 'All Types';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [selectedType, setSelectedType] = useState(initialType);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedLocation !== 'All Locations') params.set('location', selectedLocation);
    if (selectedType !== 'All Types') params.set('type', selectedType);
    if (searchTerm) params.set('search', searchTerm);
    setSearchParams(params);
  }, [selectedCategory, selectedLocation, selectedType, searchTerm, setSearchParams]);

  // Filter and search events
  const filteredEvents = useMemo(() => {
    return eventsData.filter(event => {
      const matchCategory = !selectedCategory || event.category === selectedCategory;
      const matchLocation = selectedLocation === 'All Locations' || event.location === selectedLocation;
      const matchType = selectedType === 'All Types' || event.type === selectedType;
      const matchSearch = 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.instructor.toLowerCase().includes(searchTerm.toLowerCase());

      return matchCategory && matchLocation && matchType && matchSearch;
    });
  }, [selectedCategory, selectedLocation, selectedType, searchTerm]);

  // Paginate events
  const totalPages = Math.ceil(filteredEvents.length / ITEMS_PER_PAGE);
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedEvents = filteredEvents.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedLocation, selectedType, searchTerm]);

  const handleRegisterClick = (event) => {
    setSelectedEvent(event);
    setShowModal(true);
  };

  const handleConfirmRegistration = () => {
    setShowModal(false);
    setShowConfirmation(true);
    setTimeout(() => {
      setShowConfirmation(false);
    }, 3000);
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSelectedLocation('All Locations');
    setSelectedType('All Types');
    setSearchTerm('');
    setCurrentPage(1);
  };

  return (
    <div className='events-list-page'>
      {/* Search Bar */}
      <div className='events-search-section'>
        <div className='search-container'>
          <input
            type='text'
            className='events-search-input'
            placeholder='Search events by title, instructor, or description...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className='search-btn'>
            🔍
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className='events-container'>
        {/* Sidebar */}
        <EventSidebar
          selectedCategory={selectedCategory}
          selectedLocation={selectedLocation}
          selectedType={selectedType}
          onCategoryChange={setSelectedCategory}
          onLocationChange={setSelectedLocation}
          onTypeChange={setSelectedType}
          onClearFilters={handleClearFilters}
        />

        {/* Main Content Area */}
        <main className='events-main'>
          {/* Results Header */}
          <div className='results-header'>
            <div>
              <h2>Events</h2>
              <p className='results-count'>
                Showing {filteredEvents.length > 0 ? startIdx + 1 : 0} - {Math.min(startIdx + ITEMS_PER_PAGE, filteredEvents.length)} of {filteredEvents.length} events
              </p>
            </div>
            {(selectedCategory || selectedLocation !== 'All Locations' || selectedType !== 'All Types' || searchTerm) && (
              <button className='btn-clear-active' onClick={handleClearFilters}>
                ✕ Clear Filters
              </button>
            )}
          </div>

          {/* Events Grid */}
          <EventGrid
            events={paginatedEvents}
            onRegisterClick={handleRegisterClick}
            isLoading={false}
          />

          {/* Pagination */}
          {filteredEvents.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </main>
      </div>

      {/* Modals */}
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
            <div className='confirmation-icon'>✓</div>
            <h2>Registration Successful!</h2>
            <p>You have successfully registered for <strong>{selectedEvent?.title}</strong>.</p>
            <p className='confirmation-details'>
              You will receive a confirmation email shortly with event details.
            </p>
            <button 
              className='btn-confirm-ok' 
              onClick={() => setShowConfirmation(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsListPage;
