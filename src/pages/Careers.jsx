import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Careers = () => {
  return (
    <div>
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className='hero-section'>
          <div className='hero-content'>
            <h1>Find Your Dream Career</h1>
            <p>Explore exciting job opportunities in tech, design, data, and more. Start your journey with Learnify.</p>
            <div className='hero-actions'>
              <a href='#' className='btn-primary'>Browse Jobs</a>
              <a href='#' className='btn-outline'>Post a Job</a>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className='stats-section'>
          <h2 className='stats-title'>Career Opportunities</h2>
          <div className='stats-grid'>
            <div className='stat-card'>
              <div className='stat-number'>12,000+</div>
              <div className='stat-label'>Active Listings</div>
            </div>
            <div className='stat-card'>
              <div className='stat-number'>2,500+</div>
              <div className='stat-label'>Hiring Companies</div>
            </div>
            <div className='stat-card'>
              <div className='stat-number'>85%</div>
              <div className='stat-label'>Placement Rate</div>
            </div>
            <div className='stat-card'>
              <div className='stat-number'>\</div>
              <div className='stat-label'>Avg Salary</div>
            </div>
          </div>
        </section>

        {/* Job Listings Section */}
        <section className='section'>
          <h2 className='section-header'>Featured Jobs</h2>
          <div className='cards-grid'>
            {/* Job Card 1 */}
            <div className='card'>
              <div className='card-image'>
                <img src='https://via.placeholder.com/400x200/6a11cb/ffffff?text=Software+Engineer' alt='Software Engineer' />
              </div>
              <div className='card-content'>
                <h3 className='card-title'>Senior Software Engineer</h3>
                <div className='card-meta'>
                  <span>?? Google</span>
                  <span>?? San Francisco, CA</span>
                  <span>?? \,000 - \,000</span>
                </div>
                <p className='card-description'>
                  We are looking for a passionate Senior Software Engineer to join our innovative team. You will work on cutting-edge projects involving AI, cloud computing, and large-scale distributed systems.
                </p>
                <div className='card-footer'>
                  <a href='#' className='btn-gradient'>Apply Now</a>
                </div>
              </div>
            </div>
            {/* Job Card 2 */}
            <div className='card'>
              <div className='card-image'>
                <img src='https://via.placeholder.com/400x200/2575fc/ffffff?text=Data+Scientist' alt='Data Scientist' />
              </div>
              <div className='card-content'>
                <h3 className='card-title'>Data Scientist</h3>
                <div className='card-meta'>
                  <span>?? Netflix</span>
                  <span>?? Los Angeles, CA</span>
                  <span>?? \,000 - \,000</span>
                </div>
                <p className='card-description'>
                  As a Data Scientist, you will analyze user behavior, build recommendation models, and drive insights that improve content personalization for millions of viewers worldwide.
                </p>
                <div className='card-footer'>
                  <a href='#' className='btn-gradient'>Apply Now</a>
                </div>
              </div>
            </div>
            {/* Job Card 3 */}
            <div className='card'>
              <div className='card-image'>
                <img src='https://via.placeholder.com/400x200/ff9e6d/ffffff?text=UX+Designer' alt='UX Designer' />
              </div>
              <div className='card-content'>
                <h3 className='card-title'>UX/UI Designer</h3>
                <div className='card-meta'>
                  <span>?? Airbnb</span>
                  <span>?? New York, NY</span>
                  <span>?? \,000 - \,000</span>
                </div>
                <p className='card-description'>
                  Create beautiful, intuitive interfaces that delight users. You will work closely with product managers and engineers to design the next generation of travel experiences.
                </p>
                <div className='card-footer'>
                  <a href='#' className='btn-gradient'>Apply Now</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className='hero-section' style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #f5f7ff 100%)', padding: '4rem 2rem' }}>
          <div className='hero-content'>
            <h2>Ready to Advance Your Career?</h2>
            <p>Join thousands of professionals who have transformed their careers with Learnify's expert-led courses and career support.</p>
            <div className='hero-actions'>
              <a href='/courses' className='btn-primary'>Explore Courses</a>
              <a href='#' className='btn-outline'>Learn More</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Careers;
