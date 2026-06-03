import React from 'react';
import './CourseCard.css';

// Custom inline SVG course illustrations for a highly premium, reliable look
const renderCourseGraphic = (courseId) => {
  switch (courseId) {
    case 'react-masterclass':
      return (
        <div className="course-graphic react-theme">
          <svg viewBox="0 0 100 100" className="graphic-svg">
            <ellipse cx="50" cy="50" rx="38" ry="15" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(30 50 50)" />
            <ellipse cx="50" cy="50" rx="38" ry="15" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(90 50 50)" />
            <ellipse cx="50" cy="50" rx="38" ry="15" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(150 50 50)" />
            <circle cx="50" cy="50" r="6" fill="currentColor" />
          </svg>
          <div className="tech-badge">Next.js 15</div>
        </div>
      );
    case 'ai-python-development':
      return (
        <div className="course-graphic python-theme">
          <svg viewBox="0 0 100 100" className="graphic-svg">
            <path d="M50 20 C65 20, 70 25, 70 35 C70 42, 65 45, 55 45 L50 45 L50 50 L45 50 L45 35 L50 35 Z" fill="currentColor" opacity="0.9"/>
            <path d="M50 80 C35 80, 30 75, 30 65 C30 58, 35 55, 45 55 L50 55 L50 50 L55 50 L55 65 L50 65 Z" fill="currentColor" opacity="0.6"/>
            {/* Neural Net Nodes */}
            <circle cx="25" cy="35" r="4" fill="#10b981" />
            <circle cx="20" cy="50" r="4" fill="#10b981" />
            <circle cx="75" cy="50" r="4" fill="#10b981" />
            <circle cx="80" cy="65" r="4" fill="#10b981" />
            <line x1="25" y1="35" x2="45" y2="50" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="20" y1="50" x2="45" y2="55" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="75" y1="50" x2="55" y2="50" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="80" y1="65" x2="55" y2="65" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
          </svg>
          <div className="tech-badge">TensorFlow</div>
        </div>
      );
    case 'ui-ux-figma-design':
      return (
        <div className="course-graphic figma-theme">
          <svg viewBox="0 0 100 100" className="graphic-svg">
            <path d="M38 25 A12.5 12.5 0 0 0 38 50 A12.5 12.5 0 0 0 38 75 C45 75, 50 70, 50 62.5 C50 55, 45 50, 38 50 C45 50, 50 45, 50 37.5 C50 30, 45 25, 38 25 Z" fill="none" stroke="currentColor" strokeWidth="4" />
            <circle cx="62.5" cy="37.5" r="12.5" fill="none" stroke="currentColor" strokeWidth="4" />
            <path d="M62.5 50 A12.5 12.5 0 0 1 62.5 75 L50 75 L50 50 Z" fill="currentColor" />
          </svg>
          <div className="tech-badge">Figma</div>
        </div>
      );
    case 'cybersecurity-hands-on':
      return (
        <div className="course-graphic cyber-theme">
          <svg viewBox="0 0 100 100" className="graphic-svg">
            <rect x="30" y="45" width="40" height="30" rx="6" fill="none" stroke="currentColor" strokeWidth="5" />
            <path d="M38 45V34a12 12 0 0 1 24 0v11" fill="none" stroke="currentColor" strokeWidth="5" />
            <circle cx="50" cy="58" r="4" fill="currentColor" />
            <line x1="50" y1="62" x2="50" y2="68" stroke="currentColor" strokeWidth="2.5" />
          </svg>
          <div className="tech-badge">Ethical</div>
        </div>
      );
    case 'financial-analysis-valuation':
      return (
        <div className="course-graphic finance-theme">
          <svg viewBox="0 0 100 100" className="graphic-svg">
            <rect x="20" y="65" width="12" height="15" fill="currentColor" opacity="0.4"/>
            <rect x="38" y="45" width="12" height="35" fill="currentColor" opacity="0.7"/>
            <rect x="56" y="30" width="12" height="50" fill="currentColor" opacity="0.9"/>
            <rect x="74" y="15" width="12" height="65" fill="currentColor" />
            <polyline points="26 60 44 40 62 25 80 10" fill="none" stroke="#fbbf24" strokeWidth="3" />
            <circle cx="80" cy="10" r="4" fill="#fbbf24" />
          </svg>
          <div className="tech-badge">Excel</div>
        </div>
      );
    case 'digital-marketing-agency':
      return (
        <div className="course-graphic marketing-theme">
          <svg viewBox="0 0 100 100" className="graphic-svg">
            <path d="M20 70 L35 70 L55 50 L55 30 L35 30 Z" fill="none" stroke="currentColor" strokeWidth="4" />
            <path d="M55 40 C65 40, 75 35, 75 30 C75 25, 65 20, 55 20" fill="none" stroke="currentColor" strokeWidth="4" />
            <path d="M20 70 L15 80 L25 80 Z" fill="currentColor" />
            {/* Waves */}
            <path d="M68 50 A 10 10 0 0 1 82 64" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M74 44 A 18 18 0 0 1 94 64" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
          <div className="tech-badge">SEO / PPC</div>
        </div>
      );
    default:
      return (
        <div className="course-graphic default-theme">
          <svg viewBox="0 0 100 100" className="graphic-svg">
            <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="3" />
            <polygon points="45,40 60,50 45,60" fill="currentColor" />
          </svg>
          <div className="tech-badge">Course</div>
        </div>
      );
  }
};

const renderStars = (rating) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      stars.push(<span key={i}>★</span>);
    } else if (i === fullStars + 1 && hasHalfStar) {
      stars.push(<span key={i} className="half-star">★</span>); // Custom logic for visual representation
    } else {
      stars.push(<span key={i} className="star-empty">★</span>);
    }
  }
  return stars;
};

export default function CourseCard({ course, onClick }) {
  const formattedReviews = course.ratingCount.toLocaleString();
  
  return (
    <div className="course-card glass" onClick={onClick}>
      {/* Visual Thumbnail */}
      <div className="course-card-image">
        {renderCourseGraphic(course.id)}
        
        {/* Course Badges */}
        <div className="card-badge-container">
          {course.bestseller && <span className="badge-best-seller">Bestseller</span>}
          {course.featured && <span className="badge-featured">Featured</span>}
        </div>
      </div>

      {/* Info Content */}
      <div className="course-card-content">
        <h3 className="course-card-title">{course.title}</h3>
        <p className="course-card-instructor">{course.instructor.name}</p>

        {/* Rating summary */}
        <div className="course-card-rating">
          <span className="rating-num">{course.rating.toFixed(1)}</span>
          <div className="stars-container">
            {renderStars(course.rating)}
          </div>
          <span className="rating-count">({formattedReviews})</span>
        </div>

        {/* Course Details (Durations, Level, Lectures) */}
        <div className="course-card-meta">
          <span>{course.duration}</span>
          <span className="meta-separator">•</span>
          <span>{course.lectures} lectures</span>
          <span className="meta-separator">•</span>
          <span className="meta-level-badge">{course.level}</span>
        </div>

        {/* Price Tag */}
        <div className="course-card-price">
          <span className="price-current">${course.price}</span>
          <span className="price-original">${course.oldPrice}</span>
        </div>
      </div>
    </div>
  );
}
