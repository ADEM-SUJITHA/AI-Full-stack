import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { categoriesData } from './Categories';
import { coursesData } from './Courses';
import './CategoryDetails.css';

const CategoryDetails = () => {
  const { id } = useParams();

  // Find category based on ID
  const category = categoriesData.find((item) => item.id === parseInt(id, 10));

  if (!category) {
    return (
      <div className="category-details-error section">
        <div className="container error-container">
          <h2>Category Not Found</h2>
          <p>We couldn't find the learning category you are looking for.</p>
          <Link to="/categories" className="btn btn-primary">
            Back to Categories
          </Link>
        </div>
      </div>
    );
  }

  // Cross-reference related courses with master coursesData to enable active linking
  const getCourseLink = (courseTitle) => {
    // Attempt to match by name (case-insensitive)
    const matched = coursesData.find(
      (c) => c.title.toLowerCase() === courseTitle.toLowerCase()
    );
    return matched ? `/courses/${matched.id}` : null;
  };

  return (
    <div className="category-details-page">
      {/* Banner */}
      <div className="category-banner-section">
        <div className="category-banner-overlay"></div>
        <img src={category.image} alt={category.name} className="category-banner-img" />
        <div className="container category-banner-content">
          <span className="category-badge">Learning Domain</span>
          <h1 className="category-detail-title">{category.name}</h1>
        </div>
      </div>

      {/* Main Info */}
      <div className="category-info-section section">
        <div className="container category-info-container">
          <div className="category-description-block">
            <h2 className="section-subtitle-left">Domain Description</h2>
            <p className="category-full-desc">{category.fullDesc}</p>
            <p className="category-extra-info">
              Our curriculum in this domain is structured to serve learners at all levels, combining academic theory with real-world applications. By choosing courses under this category, you will gain access to mentored projects, live webinars, and a community of active learners.
            </p>
          </div>

          <div className="category-courses-block">
            <h2 className="section-subtitle-left">Related Courses & Tracks</h2>
            <div className="related-courses-grid">
              {category.relatedCourses.map((courseName, index) => {
                const linkUrl = getCourseLink(courseName);
                if (linkUrl) {
                  return (
                    <Link to={linkUrl} key={index} className="related-course-card active-link-card">
                      <div className="card-bullet"></div>
                      <div className="related-course-info">
                        <h4>{courseName}</h4>
                        <span className="link-indicator">View Course details →</span>
                      </div>
                    </Link>
                  );
                } else {
                  return (
                    <div key={index} className="related-course-card static-card">
                      <div className="card-bullet gray-bullet"></div>
                      <div className="related-course-info">
                        <h4>{courseName}</h4>
                        <span className="spec-indicator">Registration coming soon</span>
                      </div>
                    </div>
                  );
                }
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryDetails;
