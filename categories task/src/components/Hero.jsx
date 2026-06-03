import React, { useState } from 'react';
import './Hero.css';

export default function Hero({ searchQuery, setSearchQuery }) {
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(localSearch);
  };

  return (
    <section className="hero-section">
      {/* Decorative Orbs */}
      <div className="decor-orb orb-1"></div>
      <div className="decor-orb orb-2"></div>
      
      <div className="hero-container container">
        <div className="hero-content">
          <span className="hero-tagline">🚀 Future-Proof Your Skills</span>
          <h1 className="hero-title">
            Unlock Knowledge, <br />
            Build <span className="gradient-text-purple-blue">Unlimited</span> Future.
          </h1>
          <p className="hero-description">
            Choose from over 250,000+ interactive video courses in web development, 
            artificial intelligence, design, business, and marketing taught by industry leaders.
          </p>

          <form className="hero-search-form" onSubmit={handleSearchSubmit}>
            <div className="hero-search-wrapper">
              <svg className="hero-search-icon" viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input 
                type="text" 
                placeholder="What do you want to learn today?" 
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary hero-search-btn">
                Search
              </button>
            </div>
          </form>

          {/* Quick Stats */}
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">250K+</span>
              <span className="stat-label">Online Courses</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">45M+</span>
              <span className="stat-label">Active Students</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">4.8★</span>
              <span className="stat-label">Average Rating</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="floating-card design-card glass">
            <div className="floating-icon icon-palette">🎨</div>
            <div>
              <h5>UI/UX Design</h5>
              <p>Figma Masterclass</p>
            </div>
          </div>
          <div className="floating-card dev-card glass">
            <div className="floating-icon icon-code">💻</div>
            <div>
              <h5>Development</h5>
              <p>Next.js & React 19</p>
            </div>
          </div>
          <div className="floating-card ai-card glass">
            <div className="floating-icon icon-brain">🤖</div>
            <div>
              <h5>Artificial Intelligence</h5>
              <p>Deep Learning & Python</p>
            </div>
          </div>
          
          {/* Main Visual Circle */}
          <div className="hero-circle-glow">
            <svg className="rotating-dashed-ring" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" stroke="rgba(139, 92, 246, 0.3)" strokeWidth="1" strokeDasharray="5 5" fill="none" />
            </svg>
            <div className="center-sphere">
              <span className="sphere-inner">🎓</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
