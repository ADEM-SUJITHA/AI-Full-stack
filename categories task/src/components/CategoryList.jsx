import React from 'react';
import './CategoryList.css';
import { categories } from '../data/coursesData';

const getCategoryIcon = (iconName) => {
  switch (iconName) {
    case 'code':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6"></polyline>
          <polyline points="8 6 2 12 8 18"></polyline>
        </svg>
      );
    case 'briefcase':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
        </svg>
      );
    case 'palette':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 14.7255 3.09032 17.1962 4.85857 19C5.02849 19.17 5.11345 19.255 5.16108 19.3562C5.20286 19.445 5.21558 19.5447 5.19702 19.6423C5.17585 19.7536 5.09703 19.8662 4.93938 20.0914L4.85507 20.2119C4.54226 20.6588 4.38586 20.8822 4.41723 21.0825C4.44859 21.2828 4.66141 21.419 5.08705 21.6914C6.88318 22.8407 9.35926 23.0427 12 22.0001V22Z"></path>
          <circle cx="7.5" cy="10.5" r="1.5" fill="currentColor"></circle>
          <circle cx="11.5" cy="7.5" r="1.5" fill="currentColor"></circle>
          <circle cx="16.5" cy="9.5" r="1.5" fill="currentColor"></circle>
          <circle cx="15.5" cy="14.5" r="1.5" fill="currentColor"></circle>
        </svg>
      );
    case 'database':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
          <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path>
        </svg>
      );
    case 'trending-up':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
          <polyline points="17 6 23 6 23 12"></polyline>
        </svg>
      );
    case 'music':
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18V5l12-2v13"></path>
          <circle cx="6" cy="18" r="3"></circle>
          <circle cx="18" cy="16" r="3"></circle>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
        </svg>
      );
  }
};

export default function CategoryList({ activeCategory, setActiveCategory }) {
  return (
    <section className="categories-section container">
      <div className="section-header">
        <h2 className="section-title">Explore Top Categories</h2>
        <p className="section-subtitle">Jump directly into a structured learning path curated by specialists</p>
      </div>

      <div className="categories-grid">
        {/* 'All Courses' pill/card */}
        <div 
          className={`category-card glass ${activeCategory === '' ? 'active' : ''}`}
          onClick={() => setActiveCategory('')}
        >
          <div className="cat-icon-container icon-all">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
          </div>
          <div className="cat-info">
            <h3 className="cat-name">All Courses</h3>
            <p className="cat-count">Browse all topics</p>
          </div>
        </div>

        {/* Dynamic Category Cards */}
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <div 
              key={cat.id} 
              className={`category-card glass ${isActive ? 'active' : ''} ${cat.id}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <div className="cat-icon-container">
                {getCategoryIcon(cat.icon)}
              </div>
              <div className="cat-info">
                <h3 className="cat-name">{cat.name}</h3>
                <p className="cat-count">{cat.count}+ Courses</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
