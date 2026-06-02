import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Courses = () => {
  return (
    <div>
      <Navbar />
      <main>
        <section className='hero'>
          <h1>Courses</h1>
          <p>Explore our extensive library of courses.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Courses;
