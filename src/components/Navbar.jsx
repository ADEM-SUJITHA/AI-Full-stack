import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className='navbar'>
      <div className='navbar-content'>
        <div className='navbar-logo'>
          <Link to='/'>Learnify</Link>
        </div>
        <div className='navbar-menu'>
          <Link to='/'>Home</Link>
          <Link to='/courses'>Courses</Link>
          <Link to='/events' className='active'>Events</Link>
          <Link to='/about'>About</Link>
          <Link to='/contact'>Contact</Link>
          <Link to='/careers'>Careers</Link>
          <div className='navbar-user'>
            <Link to='/dashboard'>User Dashboard</Link>
          </div>
        </div>
        {/* Mobile menu button */}
        <div className='mobile-menu-btn' onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div className='navbar-menu mobile-menu-open'>
          <Link to='/'>Home</Link>
          <Link to='/courses'>Courses</Link>
          <Link to='/events' className='active'>Events</Link>
          <Link to='/about'>About</Link>
          <Link to='/contact'>Contact</Link>
          <Link to='/careers'>Careers</Link>
          <div className='navbar-user'>
            <Link to='/dashboard'>User Dashboard</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
