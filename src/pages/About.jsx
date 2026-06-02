import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const About = () => {
  return (
    <div>
      <Navbar />
      <main>
        <section className='hero'>
          <h1>About Us</h1>
          <p>Learn more about Learnify.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
