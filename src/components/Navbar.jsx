import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiMenu, FiX, FiSearch, FiLogIn, FiUserPlus, FiShoppingCart, FiChevronDown } from 'react-icons/fi';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = ['Home', 'Courses', 'Events', 'About Us', 'Contact Us'];
  
  const categories = ['Web Development', 'Data Science', 'AI & ML', 'Cyber Security', 'Cloud Computing', 'UI/UX Design', 'Mobile Development', 'Digital Marketing'];

  let closeTimeout;

  const handleMouseEnter = () => {
    clearTimeout(closeTimeout);
    setCategoriesOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeout = setTimeout(() => {
      setCategoriesOpen(false);
    }, 200);
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled ? 'bg-white shadow-lg py-3' : 'bg-white/95 backdrop-blur-sm py-4'
      }`}
    >
      <div className="container-custom flex items-center justify-between gap-6">
        
        {/* Logo */}
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="text-2xl font-extrabold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent cursor-pointer whitespace-nowrap"
        >
          SkillBridge
        </motion.div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6 flex-1">
          
          {/* Categories Dropdown */}
          <div 
            className="relative"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <button className="flex items-center gap-1 text-gray-700 hover:text-purple-600 transition font-medium">
              Categories <FiChevronDown size={16} />
            </button>
            {categoriesOpen && (
              <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl shadow-lg py-2 z-50 border border-gray-100">
                {categories.map(cat => (
                  <a key={cat} href="#" className="block px-4 py-2 text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition">
                    {cat}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search for courses, skills, or topics..."
                className="w-full pl-11 pr-4 py-2.5 rounded-full border border-gray-200 focus:border-purple-500 focus:outline-none transition bg-gray-50"
              />
            </div>
          </div>

          {/* Navigation Links with Underline Animation */}
          <div className="flex items-center gap-6">
            {navLinks.map((link, index) => (
              <motion.a
                key={link}
                href="#"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative text-gray-700 hover:text-purple-600 transition font-medium whitespace-nowrap group"
              >
                {link}
                {/* Underline Animation */}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300 group-hover:w-full"></span>
              </motion.a>
            ))}
          </div>
        </div>

        {/* Right Side - Cart, Log in & Sign up */}
        <div className="hidden lg:flex items-center gap-4">
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="relative cursor-pointer"
          >
            <FiShoppingCart className="text-gray-700 hover:text-purple-600 transition text-xl" />
            <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              0
            </span>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative flex items-center gap-2 text-gray-700 hover:text-purple-600 transition font-medium group"
          >
            <FiLogIn /> Log in
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300 group-hover:w-full"></span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 5px 15px rgba(147, 51, 234, 0.3)' }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-5 py-2 rounded-full font-semibold flex items-center gap-2 shadow-md"
          >
            <FiUserPlus /> Sign up
          </motion.button>
        </div>

        {/* Mobile Menu Button */}
        <button className="lg:hidden text-gray-700" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="lg:hidden bg-white border-t mt-3 py-4 px-6 flex flex-col gap-4 shadow-lg"
        >
          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              className="w-full pl-11 pr-4 py-2 rounded-full border border-gray-200 bg-gray-50"
            />
          </div>
          
          <details className="group">
            <summary className="text-gray-700 py-2 cursor-pointer font-medium">Categories</summary>
            <div className="pl-4 mt-2 flex flex-col gap-2">
              {categories.map(cat => (
                <a key={cat} href="#" className="text-gray-600 py-1 hover:text-purple-600 transition text-sm">
                  {cat}
                </a>
              ))}
            </div>
          </details>
          
          {navLinks.map((link) => (
            <a key={link} href="#" className="text-gray-700 py-2 hover:text-purple-600 transition font-medium">
              {link}
            </a>
          ))}
          
          <div className="flex items-center gap-4 py-2">
            <FiShoppingCart className="text-gray-700 text-xl" />
            <span>Cart</span>
          </div>
          
          <div className="flex flex-col gap-3 pt-2">
            <button className="flex items-center justify-center gap-2 border border-purple-600 text-purple-600 py-2 rounded-full font-semibold hover:bg-purple-50 transition">
              <FiLogIn /> Log in
            </button>
            <button className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-2 rounded-full font-semibold shadow-md">
              <FiUserPlus /> Sign up
            </button>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;