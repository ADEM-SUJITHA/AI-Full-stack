import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-icon">S</span>
          SkillSphere
        </NavLink>

        <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle navigation">
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isOpen ? 'open' : ''}`}></span>
        </button>

        <ul className={`navbar-links ${isOpen ? 'active' : ''}`}>
          <li className="navbar-item">
            <NavLink 
              to="/" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
              end
            >
              Home
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink 
              to="/courses" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Courses
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink 
              to="/categories" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Categories
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink 
              to="/events" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Events
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink 
              to="/login" 
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Login
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink 
              to="/signup" 
              className={({ isActive }) => `navbar-link navbar-signup-btn ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Signup
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
