import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Contact = () => {
  return (
    <div>
      <Navbar />
      <main>
        <section className='hero'>
          <h1>Contact Us</h1>
          <p>Get in touch with our team.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
