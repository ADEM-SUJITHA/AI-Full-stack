import React, { useState } from 'react';
import './CourseDetail.css';

// Reusing graphics generator for visual consistency
const renderDetailGraphic = (courseId) => {
  switch (courseId) {
    case 'react-masterclass':
      return (
        <div className="detail-graphic react-theme">
          <svg viewBox="0 0 100 100" className="detail-graphic-svg">
            <ellipse cx="50" cy="50" rx="38" ry="15" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(30 50 50)" />
            <ellipse cx="50" cy="50" rx="38" ry="15" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(90 50 50)" />
            <ellipse cx="50" cy="50" rx="38" ry="15" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(150 50 50)" />
            <circle cx="50" cy="50" r="6" fill="currentColor" />
          </svg>
        </div>
      );
    case 'ai-python-development':
      return (
        <div className="detail-graphic python-theme">
          <svg viewBox="0 0 100 100" className="detail-graphic-svg">
            <path d="M50 20 C65 20, 70 25, 70 35 C70 42, 65 45, 55 45 L50 45 L50 50 L45 50 L45 35 L50 35 Z" fill="currentColor" />
            <path d="M50 80 C35 80, 30 75, 30 65 C30 58, 35 55, 45 55 L50 55 L50 50 L55 50 L55 65 L50 65 Z" fill="currentColor" opacity="0.7"/>
            <circle cx="25" cy="35" r="4" fill="#10b981" />
            <circle cx="20" cy="50" r="4" fill="#10b981" />
            <circle cx="75" cy="50" r="4" fill="#10b981" />
            <circle cx="80" cy="65" r="4" fill="#10b981" />
            <line x1="25" y1="35" x2="45" y2="50" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="20" y1="50" x2="45" y2="55" stroke="#10b981" strokeWidth="1" strokeDasharray="2 2" />
          </svg>
        </div>
      );
    case 'ui-ux-figma-design':
      return (
        <div className="detail-graphic figma-theme">
          <svg viewBox="0 0 100 100" className="detail-graphic-svg">
            <path d="M38 25 A12.5 12.5 0 0 0 38 50 A12.5 12.5 0 0 0 38 75 C45 75, 50 70, 50 62.5 C50 55, 45 50, 38 50 C45 50, 50 45, 50 37.5 C50 30, 45 25, 38 25 Z" fill="none" stroke="currentColor" strokeWidth="4" />
            <circle cx="62.5" cy="37.5" r="12.5" fill="none" stroke="currentColor" strokeWidth="4" />
            <path d="M62.5 50 A12.5 12.5 0 0 1 62.5 75 L50 75 L50 50 Z" fill="currentColor" />
          </svg>
        </div>
      );
    case 'cybersecurity-hands-on':
      return (
        <div className="detail-graphic cyber-theme">
          <svg viewBox="0 0 100 100" className="detail-graphic-svg">
            <rect x="30" y="45" width="40" height="30" rx="6" fill="none" stroke="currentColor" strokeWidth="5" />
            <path d="M38 45V34a12 12 0 0 1 24 0v11" fill="none" stroke="currentColor" strokeWidth="5" />
            <circle cx="50" cy="58" r="4" fill="currentColor" />
          </svg>
        </div>
      );
    case 'financial-analysis-valuation':
      return (
        <div className="detail-graphic finance-theme">
          <svg viewBox="0 0 100 100" className="detail-graphic-svg">
            <rect x="20" y="65" width="12" height="15" fill="currentColor" opacity="0.4"/>
            <rect x="38" y="45" width="12" height="35" fill="currentColor" opacity="0.7"/>
            <rect x="56" y="30" width="12" height="50" fill="currentColor" opacity="0.9"/>
            <rect x="74" y="15" width="12" height="65" fill="currentColor" />
          </svg>
        </div>
      );
    case 'digital-marketing-agency':
      return (
        <div className="detail-graphic marketing-theme">
          <svg viewBox="0 0 100 100" className="detail-graphic-svg">
            <path d="M20 70 L35 70 L55 50 L55 30 L35 30 Z" fill="none" stroke="currentColor" strokeWidth="4" />
            <path d="M55 40 C65 40, 75 35, 75 30 C75 25, 65 20, 55 20" fill="none" stroke="currentColor" strokeWidth="4" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="detail-graphic default-theme">
          <svg viewBox="0 0 100 100" className="detail-graphic-svg">
            <polygon points="40,30 70,50 40,70" fill="currentColor" />
          </svg>
        </div>
      );
  }
};

const renderStars = (rating) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span key={i} className={i <= fullStars ? 'star-filled' : 'star-empty'}>
        ★
      </span>
    );
  }
  return stars;
};

export default function CourseDetail({ course, onBack }) {
  const [activeSection, setActiveSection] = useState(0); // Accordion tracking
  const [purchaseStatus, setPurchaseStatus] = useState(null); // 'cart' | 'buy' | null

  const handlePurchase = (type) => {
    setPurchaseStatus(type);
    setTimeout(() => {
      alert(type === 'cart' ? 'Added to Cart successfully!' : 'Redirecting to checkout payment gate!');
      setPurchaseStatus(null);
    }, 600);
  };

  const discountPercent = Math.round(((course.oldPrice - course.price) / course.oldPrice) * 100);

  return (
    <div className="course-detail-page">
      {/* Hero Header Area */}
      <div className="detail-hero-banner">
        <div className="container banner-grid">
          <div className="banner-info">
            {/* Navigation Breadcrumb */}
            <div className="breadcrumbs">
              <span onClick={onBack} className="breadcrumb-link">Courses</span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-category">{course.category.toUpperCase()}</span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-current">{course.title.substring(0, 25)}...</span>
            </div>

            <button onClick={onBack} className="btn-back btn btn-secondary">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              Back to Catalog
            </button>

            {course.bestseller && <span className="bestseller-banner-badge">Bestseller</span>}

            <h1 className="detail-title">{course.title}</h1>
            <p className="detail-headline">{course.headline}</p>

            <div className="detail-meta-rating">
              <span className="badge-rating-val">{course.rating.toFixed(1)}</span>
              <div className="stars-container">
                {renderStars(course.rating)}
              </div>
              <span className="reviews-num-link">({course.ratingCount.toLocaleString()} ratings)</span>
              <span className="students-num">{course.studentsCount.toLocaleString()} students</span>
            </div>

            <div className="detail-misc-info">
              <span>Created by <strong className="instructor-link">{course.instructor.name}</strong></span>
              <span>Last updated: {course.updatedAt}</span>
              <span>🌐 {course.language}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Page Layout Container */}
      <div className="container detail-content-container">
        <div className="detail-main-col">
          {/* What You'll Learn Section */}
          <div className="objectives-card glass">
            <h3>What you'll learn</h3>
            <div className="objectives-grid">
              {course.objectives.map((obj, i) => (
                <div key={i} className="objective-item">
                  <svg className="check-icon" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Syllabus Section (Accordions) */}
          <div className="syllabus-section">
            <h3 className="section-title-md">Course Content</h3>
            <div className="syllabus-stats">
              <span>{course.syllabus.length} sections</span>
              <span>•</span>
              <span>{course.lectures} lectures</span>
              <span>•</span>
              <span>{course.duration} total length</span>
            </div>

            <div className="accordion-group">
              {course.syllabus.map((section, sectionIdx) => {
                const isOpen = activeSection === sectionIdx;
                return (
                  <div key={sectionIdx} className="accordion-item glass">
                    <div 
                      className={`accordion-trigger ${isOpen ? 'open' : ''}`}
                      onClick={() => setActiveSection(isOpen ? null : sectionIdx)}
                    >
                      <div className="trigger-left">
                        <svg className={`chevron-icon ${isOpen ? 'rotated' : ''}`} viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                        <strong>{section.title}</strong>
                      </div>
                      <span className="trigger-right">{section.lecturesCount} lectures • {section.duration}</span>
                    </div>

                    {isOpen && (
                      <div className="accordion-panel">
                        {section.lectures.map((lecture, lIdx) => (
                          <div key={lIdx} className="lecture-row">
                            <div className="lecture-info">
                              <svg className="play-icon" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                                <polygon points="6,3 20,12 6,21"></polygon>
                              </svg>
                              <span>{lecture}</span>
                            </div>
                            <span className="preview-text">Preview</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Course Description */}
          <div className="description-section">
            <h3 className="section-title-md">Description</h3>
            <div className="description-text">
              <p>{course.description}</p>
            </div>
          </div>

          {/* Instructor Bio */}
          <div className="instructor-section">
            <h3 className="section-title-md">Instructor</h3>
            <h4 className="instructor-title">{course.instructor.name}</h4>
            <p className="instructor-subtitle">{course.instructor.title}</p>
            
            <div className="instructor-details-row">
              <div className="instructor-avatar-badge">{course.instructor.avatar}</div>
              <div className="instructor-stats-col">
                <div>★ {course.instructor.rating.toFixed(1)} Instructor Rating</div>
                <div>💬 {course.instructor.reviewsCount.toLocaleString()} Reviews</div>
                <div>👤 {course.instructor.studentsCount.toLocaleString()} Students</div>
                <div>📁 {course.instructor.coursesCount} Courses</div>
              </div>
            </div>
            
            <p className="instructor-bio">{course.instructor.bio}</p>
          </div>

          {/* Student Reviews */}
          <div className="reviews-section">
            <h3 className="section-title-md">Reviews</h3>
            <div className="reviews-list">
              {course.reviews.map((rev) => (
                <div key={rev.id} className="review-card glass">
                  <div className="review-header">
                    <div className="review-user-avatar">
                      {rev.user.substring(0, 2)}
                    </div>
                    <div>
                      <div className="review-user-name">{rev.user}</div>
                      <div className="review-rating-row">
                        <div className="stars-container">
                          {renderStars(rev.rating)}
                        </div>
                        <span className="review-date">{rev.date}</span>
                      </div>
                    </div>
                  </div>
                  <p className="review-text">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Sticky Cart/Info Module */}
        <aside className="detail-sidebar-col">
          <div className="sticky-purchase-card glass">
            <div className="sidebar-image-container">
              {renderDetailGraphic(course.id)}
            </div>

            <div className="card-purchase-content">
              <div className="pricing-row">
                <span className="sidebar-price">${course.price}</span>
                <span className="sidebar-old-price">${course.oldPrice}</span>
                <span className="sidebar-discount">{discountPercent}% Off</span>
              </div>
              <p className="urgency-timer">⌛ <strong>5 hours left</strong> at this price!</p>

              <div className="sidebar-actions">
                <button 
                  className={`btn btn-primary full-width ${purchaseStatus === 'cart' ? 'loading' : ''}`}
                  onClick={() => handlePurchase('cart')}
                >
                  {purchaseStatus === 'cart' ? 'Adding...' : 'Add to Cart'}
                </button>
                <button 
                  className="btn btn-secondary full-width"
                  onClick={() => handlePurchase('buy')}
                >
                  Buy Now
                </button>
              </div>

              <div className="guarantee-text">30-Day Money-Back Guarantee</div>

              {/* Course Includes metrics */}
              <div className="includes-container">
                <h4>This course includes:</h4>
                <div className="include-item">
                  <span>📺 {course.duration} on-demand video</span>
                </div>
                <div className="include-item">
                  <span>📝 {course.lectures} downloadable resources</span>
                </div>
                <div className="include-item">
                  <span>♾️ Full lifetime access</span>
                </div>
                <div className="include-item">
                  <span>📱 Access on mobile and TV</span>
                </div>
                <div className="include-item">
                  <span>🏆 Certificate of completion</span>
                </div>
              </div>

              <div className="sidebar-footer-links">
                <span>Share Course</span>
                <span>Apply Coupon</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
