import React, { useState } from 'react';
import './Header.css';
import { categories } from '../data/coursesData';

export default function Header({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  onGoHome
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const selectCategory = (catId) => {
    setActiveCategory(catId);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="main-header glass">
      <div className="header-container container">
        {/* Logo */}
        <div className="logo" onClick={onGoHome}>
          <svg className="logo-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="url(#logoGrad)" />
            <path d="M2 17L12 22L22 17" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 12L12 17L22 12" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="logoGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>
          <span className="logo-text">LearnSphere</span>
        </div>

        {/* Categories Dropdown Trigger */}
        <div className="categories-menu-container">
          <button 
            className="categories-trigger"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-expanded={dropdownOpen}
          >
            Categories
            <svg className={`chevron-icon ${dropdownOpen ? 'rotated' : ''}`} viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          
          {dropdownOpen && (
            <div className="categories-dropdown glass">
              <div 
                className={`dropdown-item ${activeCategory === '' ? 'active' : ''}`}
                onClick={() => selectCategory('')}
              >
                All Courses
              </div>
              {categories.map((cat) => (
                <div 
                  key={cat.id} 
                  className={`dropdown-item ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => selectCategory(cat.id)}
                >
                  {cat.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="search-bar">
          <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input 
            type="text" 
            placeholder="Search for anything (React, Python, Design...)" 
            value={searchQuery}
            onChange={handleSearchChange}
          />
          {searchQuery && (
            <button className="clear-search" onClick={() => setSearchQuery('')}>
              &times;
            </button>
          )}
        </div>

        {/* Navigation Actions */}
        <nav className={`nav-actions ${mobileMenuOpen ? 'mobile-visible' : ''}`}>
          <a href="#business" className="nav-link" onClick={() => selectCategory('business')}>Teach on LearnSphere</a>
          
          {/* Shopping Cart Mock */}
          <div className="cart-wrapper">
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <span className="cart-badge">3</span>
          </div>

          {/* Notifications Icon */}
          <div className="notification-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span className="notif-dot"></span>
          </div>

          <div className="profile-avatar">KV</div>
        </nav>

        {/* Mobile Menu Toggle */}
        <button 
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Drawer Navigation (renders over screen if open) */}
      {mobileMenuOpen && (
        <div className="mobile-drawer glass">
          <div className="mobile-search">
            <input 
              type="text" 
              placeholder="Search for courses..." 
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          <div className="mobile-drawer-section">
            <h4>Categories</h4>
            <div className="mobile-cat-links">
              <div 
                className={`mobile-cat-link ${activeCategory === '' ? 'active' : ''}`}
                onClick={() => selectCategory('')}
              >
                All Courses
              </div>
              {categories.map(cat => (
                <div 
                  key={cat.id} 
                  className={`mobile-cat-link ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => selectCategory(cat.id)}
                >
                  {cat.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
