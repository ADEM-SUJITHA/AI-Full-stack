import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Courses from './pages/Courses';
import Events from './pages/Events/EventsPage';
import EventsListPage from './pages/Events/components/EventsListPage';
import EventDetailsPage from './pages/Events/components/EventDetailsPage';
import CategoryDetailsPage from './pages/CategoryDetailsPage';
import About from './pages/About';
import Contact from './pages/Contact';
import Dashboard from './pages/Dashboard';
import Careers from './pages/Careers';

function App() {
  return (
    <Router>
      <div className='App'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/courses' element={<Courses />} />
          <Route path='/events' element={<EventsListPage />} />
          <Route path='/event/:eventId' element={<EventDetailsPage />} />
          <Route path='/category/:categoryName' element={<CategoryDetailsPage />} />
          <Route path='/about' element={<About />} />
          <Route path='/contact' element={<Contact />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/careers' element={<Careers />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
