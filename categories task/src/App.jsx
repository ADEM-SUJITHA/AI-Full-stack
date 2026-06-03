import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import CategoryList from './components/CategoryList';
import CourseCard from './components/CourseCard';
import CourseDetail from './components/CourseDetail';
import { courses, categories } from './data/coursesData';
import './App.css';

export default function App() {
  const [activeCategory, setActiveCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState('home'); // 'home' | 'course-details'
  const [selectedCourseId, setSelectedCourseId] = useState(null);

  // Reset navigation to home page catalog
  const handleGoHome = () => {
    setActiveCategory('');
    setSearchQuery('');
    setSelectedCourseId(null);
    setView('home');
  };

  // Select a course to view details
  const handleSelectCourse = (courseId) => {
    setSelectedCourseId(courseId);
    setView('course-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter courses based on search text and active category
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      // Category filter
      const matchesCategory = activeCategory ? course.category === activeCategory : true;

      // Text search filter (title, headline, objectives, instructor name)
      const query = searchQuery.trim().toLowerCase();
      if (!query) return matchesCategory;

      const matchesTitle = course.title.toLowerCase().includes(query);
      const matchesHeadline = course.headline.toLowerCase().includes(query);
      const matchesInstructor = course.instructor.name.toLowerCase().includes(query);
      const matchesObjectives = course.objectives.some(obj => obj.toLowerCase().includes(query));

      return matchesCategory && (matchesTitle || matchesHeadline || matchesInstructor || matchesObjectives);
    });
  }, [activeCategory, searchQuery]);

  // Find the selected course object
  const selectedCourse = useMemo(() => {
    return courses.find(c => c.id === selectedCourseId) || null;
  }, [selectedCourseId]);

  // Determine current active category display name
  const activeCategoryName = useMemo(() => {
    if (!activeCategory) return 'All';
    const cat = categories.find(c => c.id === activeCategory);
    return cat ? cat.name : 'Unknown';
  }, [activeCategory]);

  return (
    <div className="app-layout">
      {/* Header (Visible on all pages) */}
      <Header 
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          if (view !== 'home') setView('home'); // Jump back to catalog if searching
        }}
        activeCategory={activeCategory}
        setActiveCategory={(cat) => {
          setActiveCategory(cat);
          if (view !== 'home') setView('home'); // Jump back to catalog if filtering
        }}
        onGoHome={handleGoHome}
      />

      {/* Main View Router */}
      <main className="main-content">
        {view === 'home' ? (
          <>
            {/* Hero Section (only on Catalog view) */}
            <Hero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

            {/* Category pills filtering */}
            <CategoryList 
              activeCategory={activeCategory} 
              setActiveCategory={setActiveCategory} 
            />

            {/* Catalog Grid Section */}
            <section className="catalog-section container">
              <div className="catalog-header">
                <div className="catalog-title-col">
                  {searchQuery ? (
                    <h2>
                      Search Results for <span className="gradient-text-purple-blue">"{searchQuery}"</span>
                    </h2>
                  ) : (
                    <h2>
                      Explore <span className="gradient-text-purple-blue">{activeCategoryName}</span> Courses
                    </h2>
                  )}
                  <p className="catalog-subtitle">
                    Showing {filteredCourses.length} premium training courses
                  </p>
                </div>
              </div>

              {/* Course Grid */}
              {filteredCourses.length > 0 ? (
                <div className="courses-grid">
                  {filteredCourses.map((course) => (
                    <CourseCard 
                      key={course.id} 
                      course={course} 
                      onClick={() => handleSelectCourse(course.id)} 
                    />
                  ))}
                </div>
              ) : (
                <div className="no-results glass">
                  <div className="no-results-icon">🔍</div>
                  <h3>No courses found</h3>
                  <p>We couldn't find any courses matching your filters. Try clearing your search query or choosing another category.</p>
                  <button className="btn btn-primary" onClick={handleGoHome}>
                    Reset All Filters
                  </button>
                </div>
              )}
            </section>
          </>
        ) : (
          /* Course Details View */
          selectedCourse && (
            <CourseDetail 
              course={selectedCourse} 
              onBack={handleGoHome} 
            />
          )
        )}
      </main>

      {/* Premium Footer */}
      <footer className="main-footer">
        <div className="footer-container container">
          <div className="footer-top-row">
            <div className="footer-brand">
              <div className="logo" onClick={handleGoHome}>
                <svg className="logo-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="url(#logoGradFooter)" />
                  <path d="M2 17L12 22L22 17" stroke="url(#logoGradFooter)" strokeWidth="2" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="logoGradFooter" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#a78bfa" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="logo-text">LearnSphere</span>
              </div>
              <p>State-of-the-art educational catalog modeled with React, providing pixel-perfect components and high-fidelity responsiveness.</p>
            </div>

            <div className="footer-links-grid">
              <div className="footer-links-col">
                <h4>Explore</h4>
                <a href="#about">About Us</a>
                <a href="#careers">Careers</a>
                <a href="#press">Press Center</a>
                <a href="#blog">Our Blog</a>
              </div>
              <div className="footer-links-col">
                <h4>Support</h4>
                <a href="#help">Help Center</a>
                <a href="#terms">Terms of Service</a>
                <a href="#privacy">Privacy Policy</a>
                <a href="#cookies">Cookie Settings</a>
              </div>
              <div className="footer-links-col">
                <h4>Instructors</h4>
                <a href="#teach">Teach on Platform</a>
                <a href="#guides">Teacher Guides</a>
                <a href="#funding">Equipment Grants</a>
                <a href="#affiliate">Affiliate Programs</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom-row">
            <span>&copy; {new Date().getFullYear()} LearnSphere Global, Inc. All rights reserved.</span>
            <div className="footer-socials">
              <span>Twitter</span>
              <span>LinkedIn</span>
              <span>GitHub</span>
              <span>Facebook</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
