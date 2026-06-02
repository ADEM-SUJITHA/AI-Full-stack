import "./LearnxeaFooter.css";

function LearnxeaFooter() {
  return (
    <footer className="learnxea-footer">
      <div className="footer-container">

        {/* Left Section */}
        <div className="footer-brand">
          <h2 className="footer-logo">Learnxea</h2>

          <p className="footer-description">
            Top companies choose Learnxea
          </p>

          <p className="footer-description">
            Business to build in-demand career skills.
          </p>

          <button className="business-button">
            Learnxea Business
          </button>
        </div>

        {/* Learn */}
        <div className="footer-column">
          <h4>Learn</h4>

          <a href="/">About us</a>
          <a href="/">Careers</a>
          <a href="/">Blog</a>
          <a href="/">Help and Support</a>
          <a href="/">Affiliate</a>
        </div>

        {/* Discover */}
        <div className="footer-column">
          <h4>Discover</h4>

          <a href="/">Courses</a>
          <a href="/">Instructors</a>
          <a href="/">My Learning</a>
          <a href="/">Wishlist</a>
          <a href="/">Teach on Learnxea</a>
        </div>

        {/* Legal */}
        <div className="footer-column">
          <h4>Legal & Accessibility</h4>

          <a href="/">Terms</a>
          <a href="/">Privacy Policy</a>
          <a href="/">Cookie Settings</a>
          <a href="/">Sitemap</a>
          <a href="/">Accessibility Statement</a>
        </div>

        {/* Settings */}
        <div className="footer-settings">
          <div className="dropdown-group">
            <label>Language</label>

            <select>
              <option>English</option>
            </select>
          </div>

          <div className="dropdown-group">
            <label>Country</label>

            <select>
              <option>India</option>
            </select>
          </div>
        </div>

      </div>

      <div className="footer-divider"></div>

      <div className="footer-bottom">
        © 2024 Learnxea, Inc.
      </div>
    </footer>
  );
}

export default LearnxeaFooter;