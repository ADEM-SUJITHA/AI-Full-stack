import React from 'react';
import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';

// Mock data for categories
const categoryData = {
  'web-development': {
    name: 'Web Development',
    description: 'Learn to build modern, responsive websites and web applications using the latest technologies.',
    bannerImage: 'https://via.placeholder.com/1200x400?text=Web+Development+Banner',
    stats: {
      events: 124,
      learners: 28500,
      trendingSkills: ['React', 'JavaScript', 'HTML/CSS', 'Node.jsx', 'MongoDB']
    },
    learningObjectives: [
      'Master HTML5, CSS3, and modern JavaScript (ES6+)',
      'Build responsive websites with Bootstrap and Tailwind CSS',
      'Create dynamic user interfaces with React and Vue.jsx',
      'Develop backend applications with Node.js and Express',
      'Work with databases including MongoDB and PostgreSQL',
      'Implement RESTful APIs and GraphQL',
      'Deploy applications to cloud platforms (AWS, Heroku, Netlify)'
    ],
    keySkills: ['Frontend Development', 'Backend Development', 'Database Management', 'API Development', 'Deployment'],
    industryApplications: ['E-commerce Platforms', 'Social Media Applications', 'Enterprise Software', 'SaaS Products', 'Digital Marketing Agencies'],
    certifications: ['Certified Web Developer', 'React Developer Certification', 'Node.js Certified Developer', 'AWS Certified Developer'],
    careerOpportunities: [
      {
        role: 'Frontend Developer',
        salary: '$65,000 - $110,000',
        skills: ['HTML/CSS', 'JavaScript', 'React/Vue', 'Responsive Design'],
        experience: 'Entry to Senior',
        growth: '15% (Much faster than average)'
      },
      {
        role: 'Backend Developer',
        salary: '$70,000 - $120,000',
        skills: ['Node.jsx', 'Python', 'Java', 'Databases', 'APIs'],
        experience: 'Mid to Senior',
        growth: '12% (Faster than average)'
      },
      {
        role: 'Full Stack Developer',
        salary: '$75,000 - $130,000',
        skills: ['HTML/CSS', 'JavaScript', 'Node.js/React', 'Databases'],
        experience: 'Mid to Senior',
        growth: '13% (Faster than average)'
      },
      {
        role: 'Web Designer',
        salary: '$50,000 - $85,000',
        skills: ['UI/UX Principles', 'Figma/Sketch', 'HTML/CSS', 'JavaScript'],
        experience: 'Entry to Mid',
        growth: '8% (Average)'
      }
    ],
    learningPath: [
      { stage: 'Beginner', duration: '2-3 months', courses: ['HTML/CSS Basics', 'JavaScript Fundamentals'] },
      { stage: 'Intermediate', duration: '3-4 months', courses: ['React/Vue.jsx', 'Node.js/Express'] },
      { stage: 'Advanced', duration: '4-5 months', courses: ['Full Stack Development', 'Advanced Databases'] },
      { stage: 'Professional', duration: 'Ongoing', courses: ['Architecture Patterns', 'Performance Optimization', 'DevOps'] }
    ],
    relatedCourses: [
      { id: 1, title: 'The Complete Web Development Bootcamp', image: 'https://via.placeholder.com/300x200?text=Web+Dev+Course', rating: 4.8, students: 15000 },
      { id: 2, title: 'React - The Complete Guide', image: 'https://via.placeholder.com/300x200?text=React+Course', rating: 4.9, students: 12000 },
      { id: 3, title: 'Node.js API Development Masterclass', image: 'https://via.placeholder.com/300x200?text=Node.js+Course', rating: 4.7, students: 8500 }
    ],
    relatedEvents: [
      { id: 1, title: 'React.js Workshop: Building Modern UIs', date: 'Jun 15, 2026', image: 'https://via.placeholder.com/400x250?title=React+Workshop' },
      { id: 2, title: 'Full-Stack Development Marathon', date: 'Jul 5, 2026', image: 'https://via.placeholder.com/400x250?title=Full-Stack+Marathon' }
    ],
    topCompanies: [
      { name: 'Google', logo: 'https://via.placeholder.com/100x40?text=Google' },
      { name: 'Microsoft', logo: 'https://via.placeholder.com/100x40?text=Microsoft' },
      { name: 'Amazon', logo: 'https://via.placeholder.com/100x40?text=Amazon' },
      { name: 'Meta', logo: 'https://via.placeholder.com/100x40?text=Meta' },
      { name: 'Netflix', logo: 'https://via.placeholder.com/100x40?text=Netflix' }
    ],
    faq: [
      {
        question: 'Do I need prior programming experience to start learning web development?',
        answer: 'No, our web development tracks are designed for complete beginners. We start with the fundamentals of HTML and CSS before progressing to JavaScript and frameworks.'
      },
      {
        question: 'Which is better to learn first: frontend or backend development?',
        answer: 'Most beginners start with frontend development as it provides immediate visual feedback. However, having knowledge of both makes you a more versatile developer.'
      },
      {
        question: 'How long does it take to become job-ready as a web developer?',
        answer: 'With consistent study (15-20 hours per week), most students become job-ready in 6-9 months, depending on their starting point and specialization.'
      }
    ]
  },
  'data-science': {
    name: 'Data Science',
    description: 'Master the art of extracting insights from data using statistical analysis, machine learning, and data visualization techniques.',
    bannerImage: 'https://via.placeholder.com/1200x400?text=Data+Science+Banner',
    stats: {
      events: 89,
      learners: 18500,
      trendingSkills: ['Python', 'Machine Learning', 'SQL', 'Tableau', 'Deep Learning']
    },
    learningObjectives: [
      'Master Python for data analysis and manipulation',
      'Learn statistical methods and hypothesis testing',
      'Build machine learning models for prediction and classification',
      'Create compelling data visualizations with Matplotlib and Seaborn',
      'Work with big data technologies like Spark and Hadoop',
      'Apply data science to real-world business problems',
      'Communicate insights effectively to stakeholders'
    ],
    keySkills: ['Python Programming', 'Statistical Analysis', 'Machine Learning', 'Data Visualization', 'Big Data Technologies'],
    industryApplications: ['Finance and Banking', 'Healthcare and Pharmaceuticals', 'Marketing and Advertising', 'E-commerce and Retail', 'Technology and Software'],
    certifications: ['Certified Data Scientist', 'Google Data Analytics Professional', 'IBM Data Science Certification', 'Microsoft Certified: Azure Data Scientist Associate'],
    careerOpportunities: [
      {
        role: 'Data Analyst',
        salary: '$60,000 - $95,000',
        skills: ['Python/R', 'SQL', 'Excel', 'Tableau/Power BI'],
        experience: 'Entry to Mid',
        growth: '25% (Much faster than average)'
      },
      {
        role: 'Data Scientist',
        salary: '$85,000 - $140,000',
        skills: ['Python', 'Machine Learning', 'Statistics', 'Big Data'],
        experience: 'Mid to Senior',
        growth: '22% (Much faster than average)'
      },
      {
        role: 'Machine Learning Engineer',
        salary: '$95,000 - $150,000',
        skills: ['Python', 'TensorFlow/PyTorch', 'Algorithms', 'Software Engineering'],
        experience: 'Senior',
        growth: '28% (Much faster than average)'
      },
      {
        role: 'Business Intelligence Analyst',
        salary: '$65,000 - $100,000',
        skills: ['SQL', 'Data Warehousing', 'ETL', 'Reporting'],
        experience: 'Entry to Mid',
        growth: '18% (Faster than average)'
      }
    ],
    learningPath: [
      { stage: 'Beginner', duration: '2-3 months', courses: ['Python Basics', 'Statistics Fundamentals'] },
      { stage: 'Intermediate', duration: '3-4 months', courses: ['Data Analysis with Pandas', 'SQL for Data Science'] },
      { stage: 'Advanced', duration: '4-5 months', courses: ['Machine Learning', 'Deep Learning Fundamentals'] },
      { stage: 'Professional', duration: 'Ongoing', courses: ['Big Data Technologies', 'ML Ops', 'Advanced Statistics'] }
    ],
    relatedCourses: [
      { id: 1, title: 'Data Science A-Z: Real-Life Data Science Exercises Included', image: 'https://via.placeholder.com/300x200?text=Data+Science+Course', rating: 4.6, students: 10500 },
      { id: 2, title: 'Machine Learning A-Z™: Hands-On Python & R In Data Science', image: 'https://via.placeholder.com/300x200?text=ML+Course', rating: 4.7, students: 13000 },
      { id: 3, title: 'Python for Data Analysis and Visualization', image: 'https://via.placeholder.com/300x200?text=Python+Course', rating: 4.8, students: 9200 }
    ],
    relatedEvents: [
      { id: 1, title: 'Data Science Bootcamp: Python & ML', date: 'Jun 20, 2026', image: 'https://via.placeholder.com/400x250?title=Data+Science+Bootcamp' },
      { id: 2, title: 'Machine Learning with TensorFlow', date: 'Jul 10, 2026', image: 'https://via.placeholder.com/400x250?title=ML+TensorFlow' }
    ],
    topCompanies: [
      { name: 'Google', logo: 'https://via.placeholder.com/100x40?text=Google' },
      { name: 'Facebook', logo: 'https://via.placeholder.com/100x40?text=Facebook' },
      { name: 'Amazon', logo: 'https://via.placeholder.com/100x40?text=Amazon' },
      { name: 'Netflix', logo: 'https://via.placeholder.com/100x40?text=Netflix' },
      { name: 'Uber', logo: 'https://via.placeholder.com/100x40?text=Uber' }
    ],
    faq: [
      {
        question: 'Do I need a strong math background to learn data science?',
        answer: 'While some mathematical concepts are helpful, our courses are designed to teach you the necessary math as you progress. Basic algebra and statistics knowledge is sufficient to start.'
      },
      {
        question: 'Which programming language is better for data science: Python or R?',
        answer: 'Python is more versatile and widely used in industry, while R excels in statistical analysis. We recommend starting with Python as it has broader applications.'
      },
      {
        question: 'How important is domain knowledge in data science?',
        answer: 'Domain knowledge becomes increasingly important as you advance. Understanding the business context helps you ask the right questions and produce actionable insights.'
      }
    ]
  }
  // In a real application, we would have data for all categories
};

// Helper function to get category data or default to web development
const getCategoryData = (categorySlug) => {
  return categoryData[categorySlug] || categoryData['web-development'];
};

const CategoryDetailsPage = () => {
  const { categoryName } = useParams();
  // Convert URL parameter back to category slug format
  const categorySlug = categoryName.toLowerCase().replace(/&/g, 'and').replace(/\s+/g, '-');
  const category = getCategoryData(categorySlug);
  
  if (!category) {
    return (
      <div className='category-details-page'>
        <h1>Category Not Found</h1>
        <p>The category you're looking for does not exist.</p>
        <Link to='/events'>Back to Events</Link>
      </div>
    );
  }

  return (
    <div className='category-details-page'>
      {/* Category Hero Section */}
      <section className='category-hero'>
        <img src={category.bannerImage} alt={category.name} className='category-banner' />
        <div className='category-hero-content'>
          <h1>{category.name}</h1>
          <p className='category-description'>{category.description}</p>
          <div className='category-stats'>
            <div className='stat-item'>
              <span className='stat-value'>{category.stats.events}</span>
              <span className='stat-label'>Events</span>
            </div>
            <div className='stat-item'>
              <span className='stat-value'>{category.stats.learners.toLocaleString()}</span>
              <span className='stat-label'>Learners</span>
            </div>
            <div className='stat-item'>
              <span className='stat-value'>{category.stats.trendingSkills.length}</span>
              <span className='stat-label'>Trending Skills</span>
            </div>
          </div>
          <div className='trending-skills'>
            <span className='label'>Trending Skills:</span>
            {category.stats.trendingSkills.map((skill, idx) => (
              <span key={idx} className='skill-tag'>{skill}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Objectives Section */}
      <section className='section learning-objectives'>
        <h2>Learning Objectives</h2>
        <div className='objectives-content'>
          <ul className='objectives-list'>
            {category.learningObjectives.map((obj, idx) => (
              <li key={idx} className='objective-item'>
                <span className='objective-icon'>•</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
          
          <div className='objectives-details'>
            <div className='objective-box'>
              <h3>Key Skills Gained</h3>
              <ul>
                {category.keySkills.map((skill, idx) => (
                  <li key={idx}>{skill}</li>
                ))}
              </ul>
            </div>
            <div className='objective-box'>
              <h3>Industry Applications</h3>
              <ul>
                {category.industryApplications.map((app, idx) => (
                  <li key={idx}>{app}</li>
                ))}
              </ul>
            </div>
            <div className='objective-box'>
              <h3>Certification Opportunities</h3>
              <ul>
                {category.certifications.map((cert, idx) => (
                  <li key={idx}>{cert}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Career Opportunities Section */}
      <section className='section career-opportunities'>
        <h2>Career Opportunities</h2>
        <div className='career-grid'>
          {category.careerOpportunities.map((career, idx) => (
            <div key={idx} className='career-card'>
              <h3>{career.role}</h3>
              <div className='career-salary'>Average Salary: {career.salary}</div>
              <div className='career-skills'>
                <strong>Required Skills:</strong> {career.skills.join(', ')}
              </div>
              <div className='career-experience'>
                <strong>Experience Level:</strong> {career.experience}
              </div>
              <div className='career-growth'>
                <strong>Growth Rate:</strong> {career.growth}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Roadmap Section */}
      <section className='section roadmap'>
        <h2>Learning Roadmap</h2>
        <div className='roadmap-container'>
          {category.learningPath.map((stage, idx) => (
            <div key={idx} className='roadmap-stage'>
              <div className='stage-title'>{stage.stage}</div>
              <div className='stage-duration'>Duration: {stage.duration}</div>
              <div className='stage-courses'>
                <strong>Recommended Courses:</strong>
                <ul>
                  {stage.courses.map((course, courseIdx) => (
                    <li key={courseIdx}>{course}</li>
                  ))}
                </ul>
              </div>
              {(idx < category.learningPath.length - 1) && (
                <div className='roadmap-arrow'>→</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Related Courses Section */}
      <section className='section related-courses'>
        <h2>Related Courses</h2>
        <div className='courses-grid'>
          {category.relatedCourses.map((course) => (
            <div key={course.id} className='course-card'>
              <img src={course.image} alt={course.title} className='course-image' />
              <div className='course-content'>
                <h3>{course.title}</h3>
                <div className='course-rating'>
                  ⭐ {course.rating} ({course.students.toLocaleString()} students)
                </div>
                <Link to={`/courses/${course.id}`} className='btn-view-course'>
                  View Course
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Related Events Section */}
      <section className='section related-events'>
        <h2>Related Events</h2>
        <div className='events-grid'>
          {category.relatedEvents.map((event) => (
            <div key={event.id} className='event-card'>
              <img src={event.image} alt={event.title} className='event-image' />
              <div className='event-content'>
                <h3>{event.title}</h3>
                <p className='event-date'>📅 {event.date}</p>
                <Link to='/events' className='btn-register-event'>
                  Register
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Companies Hiring Section */}
      <section className='section top-companies'>
        <h2>Top Companies Hiring</h2>
        <div className='companies-grid'>
          {category.topCompanies.map((company) => (
            <div key={company.name} className='company-card'>
              <img src={company.logo} alt={`${company.name} logo`} className='company-logo' />
              <h3>{company.name}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className='section faq'>
        <h2>Frequently Asked Questions</h2>
        <div className='faq-list'>
          {category.faq.map((faq, idx) => (
            <div key={idx} className='faq-item'>
              <div className='faq-question'>
                <h3>{faq.question}</h3>
                <button className='faq-toggle' onClick={(e) => {
                  const item = e.target.closest('.faq-item');
                  item.classList.toggle('active');
                }}>
                  <span className='toggle-icon'>+</span>
                </button>
              </div>
              <div className='faq-answer'>
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CategoryDetailsPage;
