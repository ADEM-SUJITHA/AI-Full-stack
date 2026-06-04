import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

// Import local images properly
import heroImg from '../assets/hero.jpg';

// Courses
import reactImg from '../assets/courses/react.jpg';
import pythonImg from '../assets/courses/python.jpg';
import dsImg from '../assets/courses/datascience.jpg';
import mlImg from '../assets/courses/ml.jpg';

// Categories
import progCatImg from '../assets/categories/programming.jpg';
import aiCatImg from '../assets/categories/ai.jpg';
import cloudCatImg from '../assets/categories/cloud.jpg';
import designCatImg from '../assets/categories/design.jpg';

// Events
import aiWorkshopImg from '../assets/events/ai-workshop.jpg';
import codingContestImg from '../assets/events/coding-contest.jpg';
import careerSeminarImg from '../assets/events/career-seminar.jpg';

const Home = () => {
  // Course preview mock data (4 items)
  const previewCourses = [
    {
      id: 1, // Web Development maps to React JS/HTML & CSS course
      title: 'Web Development',
      desc: 'Build modern responsive websites using HTML, CSS, JavaScript, and React.',
      image: reactImg,
    },
    {
      id: 2, // Python Programming maps to Python course
      title: 'Python Programming',
      desc: 'Master python coding from fundamentals to advanced scripting and object oriented principles.',
      image: pythonImg,
    },
    {
      id: 3, // Data Science maps to Data Science course
      title: 'Data Science',
      desc: 'Analyze, clean, and visualize complex data structures using Pandas, NumPy, and Matplotlib.',
      image: dsImg,
    },
    {
      id: 4, // Artificial Intelligence maps to Machine Learning course
      title: 'Artificial Intelligence',
      desc: 'Understand deep neural networks, machine learning models, and cognitive computing concepts.',
      image: mlImg,
    },
  ];

  // Category preview mock data (4 items)
  const previewCategories = [
    {
      id: 2, // Programming Languages ID
      name: 'Programming',
      desc: 'Code with Python, Java, JavaScript, and more.',
      image: progCatImg,
    },
    {
      id: 3, // Artificial Intelligence ID
      name: 'AI & ML',
      desc: 'Build smart algorithms and deep neural networks.',
      image: aiCatImg,
    },
    {
      id: 5, // Cloud Computing ID
      name: 'Cloud Computing',
      desc: 'Deploy apps using AWS, Azure, and Google Cloud.',
      image: cloudCatImg,
    },
    {
      id: 6, // UI/UX Design ID
      name: 'UI/UX Design',
      desc: 'Create beautiful user interfaces and graphic assets.',
      image: designCatImg,
    },
  ];

  // Event preview mock data (3 items)
  const previewEvents = [
    {
      id: 1,
      name: 'AI Workshop',
      date: 'June 15, 2026',
      image: aiWorkshopImg,
    },
    {
      id: 2,
      name: 'Coding Contest',
      date: 'July 02, 2026',
      image: codingContestImg,
    },
    {
      id: 3,
      name: 'Career Seminar',
      date: 'July 18, 2026',
      image: careerSeminarImg,
    },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <h1 className="hero-heading">Learn New Skills Online</h1>
            <p className="hero-description">
              Unlock your true learning potential with SkillSphere. Join our global classroom, study at your own pace, and acquire industry-ready skills under expert guidance.
            </p>
            <Link to="/courses" className="btn btn-primary hero-btn">
              Explore Courses
            </Link>
          </div>
          <div className="hero-image-wrapper">
            <img 
              src={heroImg} 
              alt="SkillSphere Online Academy" 
              className="hero-image"
            />
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="courses-preview-section section">
        <div className="container">
          <h2 className="section-title">Featured Courses</h2>
          <div className="grid grid-4">
            {previewCourses.map((course) => (
              <div className="card" key={course.id}>
                <img src={course.image} alt={course.title} className="card-img" />
                <div className="card-content">
                  <h3 className="card-title">{course.title}</h3>
                  <p className="card-desc">{course.desc}</p>
                  <Link to={`/courses/${course.id}`} className="btn btn-outline card-btn">
                    Learn More
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Preview Section */}
      <section className="categories-preview-section section gray-section">
        <div className="container">
          <h2 className="section-title">Featured Categories</h2>
          <div className="grid grid-4">
            {previewCategories.map((cat) => (
              <Link to={`/categories/${cat.id}`} className="card category-card-preview" key={cat.id}>
                <img src={cat.image} alt={cat.name} className="card-img" />
                <div className="card-content">
                  <h3 className="card-title">{cat.name}</h3>
                  <p className="card-desc">{cat.desc}</p>
                  <span className="category-preview-link">Explore Category →</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="preview-view-all">
            <Link to="/categories" className="btn btn-primary">
              View All Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Events Preview Section */}
      <section className="events-preview-section section">
        <div className="container">
          <h2 className="section-title">Upcoming Events</h2>
          <div className="grid grid-3">
            {previewEvents.map((event) => (
              <div className="card" key={event.id}>
                <img src={event.image} alt={event.name} className="card-img" />
                <div className="card-content">
                  <h3 className="card-title">{event.name}</h3>
                  <div className="event-date">
                    <span className="date-icon">📅</span> {event.date}
                  </div>
                  <Link to={`/events/${event.id}`} className="btn btn-primary card-btn">
                    Register Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
