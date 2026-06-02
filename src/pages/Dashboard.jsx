import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Dashboard = () => {
  return (
    <div>
      <Navbar />
      <main>
        <section className='hero'>
          <h1>User Dashboard</h1>
          <p>Welcome to your dashboard.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
