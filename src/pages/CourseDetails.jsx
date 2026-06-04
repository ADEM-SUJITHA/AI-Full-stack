import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { coursesData } from './Courses';
import './CourseDetails.css';

const CourseDetails = () => {
  const { id } = useParams();
  const [enrolled, setEnrolled] = useState(false);

  // Find course based on ID (parsed as number)
  const course = coursesData.find((item) => item.id === parseInt(id, 10));

  if (!course) {
    return (
      <div className="course-details-error section">
        <div className="container error-container">
          <h2>Course Not Found</h2>
          <p>We couldn't find the course you are looking for. It might have been moved or deleted.</p>
          <Link to="/courses" className="btn btn-primary">
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const handleEnroll = () => {
    setEnrolled(true);
  };

  return (
    <div className="course-details-page">
      {/* Course Banner */}
      <div className="course-banner-section">
        <div className="course-banner-overlay"></div>
        <img src={course.image} alt={course.title} className="course-banner-img" />
        <div className="container course-banner-content">
          <div className="course-badge">{course.level}</div>
          <h1 className="course-detail-title">{course.title}</h1>
          <p className="course-detail-instructor">
            Instructed by <strong>{course.instructor}</strong>
          </p>
        </div>
      </div>

      {/* Main Course Info Section with dynamic image card */}
      <div className="course-info-section section">
        <div className="container course-info-container-new">
          {/* Left Side: Overview */}
          <div className="course-main-content">
            <div className="info-card-new">
              <h2 className="info-card-title">Course Description</h2>
              <p className="course-description-text">{course.desc}</p>
              <p className="course-description-long">
                This comprehensive course is designed to take you from a basic conceptual understanding to advanced hands-on implementation. Under the guidance of industry professional {course.instructor}, you will work through realistic examples, coding challenges, and portfolio projects to solidify your skills.
              </p>

              <div className="course-specs-bar">
                <div className="spec-bar-item">
                  <span className="spec-bar-label">Duration:</span>
                  <span className="spec-bar-value">{course.duration}</span>
                </div>
                <div className="spec-bar-item">
                  <span className="spec-bar-label">Instructor:</span>
                  <span className="spec-bar-value">{course.instructor}</span>
                </div>
                <div className="spec-bar-item">
                  <span className="spec-bar-label">Level:</span>
                  <span className="spec-bar-value">{course.level}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Course Graphic & Enrollment Box */}
          <div className="course-sidebar-new">
            <div className="course-detail-image-card">
              <img src={course.image} alt={course.title} className="detail-card-img" />
            </div>

            <div className="sidebar-enroll-card">
              {enrolled ? (
                <div className="enrollment-success">
                  <span className="success-icon">🎉</span>
                  <div className="success-text-wrapper">
                    <h4>Enrollment Successful</h4>
                    <p>Welcome to the course! Access instructions have been sent to your email.</p>
                  </div>
                </div>
              ) : (
                <button className="btn btn-primary enroll-btn-new" onClick={handleEnroll}>
                  Enroll Now
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
