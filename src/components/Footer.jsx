import React from 'react';

const Footer = () => {
  return (
    <footer className='footer'>
      <div className='footer-content'>
        <div className='footer-section'>
          <h3>Learnify</h3>
          <p>Online learning platform for professionals.</p>
        </div>
        <div className='footer-section'>
          <h4>Company</h4>
          <ul>
            <li><a href='#'>About Us</a></li>
            <li><a href='#'>Careers</a></li>
            <li><a href='#'>Blog</a></li>
            <li><a href='#'>Press</a></li>
          </ul>
        </div>
        <div className='footer-section'>
          <h4>Support</h4>
          <ul>
            <li><a href='#'>Help Center</a></li>
            <li><a href='#'>Contact Us</a></li>
            <li><a href='#'>Terms</a></li>
            <li><a href='#'>Privacy Policy</a></li>
          </ul>
        </div>
        <div className='footer-section'>
          <h4>Connect</h4>
          <div className='social-icons'>
            <a href='#' aria-label='Facebook'>Facebook</a>
            <a href='#' aria-label='Twitter'>Twitter</a>
            <a href='#' aria-label='LinkedIn'>LinkedIn</a>
            <a href='#' aria-label='Instagram'>Instagram</a>
          </div>
        </div>
      </div>
      <div className='footer-bottom'>
        <p>&copy; {new Date().getFullYear()} Learnify. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
