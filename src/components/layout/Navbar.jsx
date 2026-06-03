import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Courses", to: "/courses" },
  { label: "Admin Portal", to: "/admin" },
  { label: "Events", to: "/events" },
  { label: "Careers", to: "/careers" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-lg shadow-purple-100/50"
          : "bg-white border-b border-gray-100"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 flex-shrink-0 group"
            aria-label="Brillon Home"
          >
            <div className="w-8 h-8 rounded-lg bg-[#A435F0] flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M3 3h5.5a3.5 3.5 0 010 7H3V3z"
                  fill="white"
                  fillOpacity="0.9"
                />
                <path
                  d="M3 10h6a3.5 3.5 0 010 7H3V10z"
                  fill="white"
                  fillOpacity="0.6"
                />
              </svg>
            </div>
            <span className="text-xl font-extrabold text-[#1C1D1F] tracking-tight">
              Brillon
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "text-[#A435F0] bg-[#F7F1FF]"
                      : "text-[#1C1D1F] hover:text-[#A435F0] hover:bg-[#F7F1FF]"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Search */}
          <form
            onSubmit={handleSearch}
            className="hidden lg:flex items-center bg-[#F7F1FF] rounded-full px-4 py-2 gap-2 w-56 xl:w-72 border border-transparent focus-within:border-[#A435F0] focus-within:bg-white transition-all duration-200"
            role="search"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4 text-[#6A6F73] flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
              />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses..."
              className="bg-transparent text-sm text-[#1C1D1F] placeholder:text-[#6A6F73] outline-none w-full"
              aria-label="Search courses"
            />
          </form>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-2">
            <button
              id="navbar-login-btn"
              className="px-4 py-2 text-sm font-medium text-[#1C1D1F] rounded-lg hover:bg-[#F7F1FF] transition-colors duration-150"
            >
              Login
            </button>
            <button
              id="navbar-register-btn"
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg bg-[#A435F0] hover:bg-[#8710D8] transition-all duration-200 shadow-md shadow-purple-200 hover:shadow-purple-300"
            >
              Register
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            id="mobile-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-[#1C1D1F] hover:bg-[#F7F1FF] transition-colors"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white animate-fade-in">
          <div className="px-4 py-4 space-y-1">
            {/* Mobile Search */}
            <form
              onSubmit={handleSearch}
              className="flex items-center gap-2 bg-[#F7F1FF] rounded-full px-4 py-2.5 mb-3 border border-transparent focus-within:border-[#A435F0]"
              role="search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[#6A6F73]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="bg-transparent text-sm text-[#1C1D1F] placeholder:text-[#6A6F73] outline-none w-full"
                aria-label="Search courses"
              />
            </form>

            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "text-[#A435F0] bg-[#F7F1FF]"
                      : "text-[#1C1D1F] hover:text-[#A435F0] hover:bg-[#F7F1FF]"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="flex gap-2 pt-2">
              <button className="flex-1 py-2 text-sm font-medium text-[#1C1D1F] rounded-lg border border-gray-200 hover:bg-[#F7F1FF] transition-colors">
                Login
              </button>
              <button className="flex-1 py-2 text-sm font-semibold text-white rounded-lg bg-[#A435F0] hover:bg-[#8710D8] transition-colors">
                Register
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
