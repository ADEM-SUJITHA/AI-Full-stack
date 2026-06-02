import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Home = () => {
  return (
    <div>
      <Navbar />
      <main>
        <section className='hero-section'>
          <div className='hero-content'>
            <h1>Welcome to Learnify</h1>
            <p>Learn anything, anywhere.</p>
            <div className='hero-actions'>
              <a href='/courses' className='btn-primary'>Explore Courses</a>
              <a href='/events' className='btn-outline'>View Events</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Home;
