import { Link } from "react-router-dom";

const footerLinks = {
  Platform: [
    { label: "Courses", to: "/courses" },
    { label: "Technical Programs", to: "/courses/technical" },
    { label: "Non-Technical Programs", to: "/courses/non-technical" },
    { label: "Internships", to: "/courses/internships" },
  ],
  Company: [
    { label: "About Us", to: "/about" },
    { label: "Careers", to: "/careers" },
    { label: "Events", to: "/events" },
    { label: "Blog", to: "/blog" },
  ],
  Support: [
    { label: "Help Center", to: "/help" },
    { label: "Contact Us", to: "/contact" },
    { label: "Privacy Policy", to: "/privacy" },
    { label: "Terms of Service", to: "/terms" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-[#1C1D1F] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-[#A435F0] flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M3 3h5.5a3.5 3.5 0 010 7H3V3z" fill="white" fillOpacity="0.9" />
                  <path d="M3 10h6a3.5 3.5 0 010 7H3V10z" fill="white" fillOpacity="0.6" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight">Brillon</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Empowering learners with industry-ready skills through expert-led
              programs and real-world projects.
            </p>
            <div className="flex gap-3">
              {["twitter", "linkedin", "github", "youtube"].map((platform) => (
                <a
                  key={platform}
                  href={`https://${platform}.com`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-[#A435F0] transition-colors duration-200"
                  aria-label={platform}
                >
                  <span className="text-xs font-bold uppercase">{platform[0]}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">
                {section}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-gray-400 hover:text-[#C570F5] transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Brillon. All rights reserved.
          </p>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <span>Built with</span>
            <span className="text-[#A435F0] mx-1">♥</span>
            <span>for learners</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
