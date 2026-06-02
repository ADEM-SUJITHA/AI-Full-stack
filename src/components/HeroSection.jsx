import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiPlay } from 'react-icons/fi';

const HeroSection = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, duration: 0.5 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.9, x: 50 },
    visible: { opacity: 1, scale: 1, x: 0, transition: { duration: 0.7 } }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white pt-24">
      <div className="container-custom relative z-10 py-12">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          
          {/* LEFT SIDE */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex-1 text-center lg:text-left"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full mb-6">
              <span className="w-2 h-2 bg-purple-600 rounded-full animate-pulse" />
              <span className="text-purple-700 text-sm font-semibold">New Student Deal</span>
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-tight">
              <span className="text-gray-900">Learning that </span>
              <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">gets you</span>
              <br />
              <span className="text-gray-900">Skills for your present</span>
              <span className="text-purple-600"> (and) </span>
              <span className="text-gray-900">your future.</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="text-gray-500 text-lg md:text-xl mt-6 max-w-lg">
              Join millions of learners worldwide and master in-demand skills with our expert-led courses.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mt-8">
              <motion.button whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(147, 51, 234, 0.3)' }} whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-3 rounded-full font-semibold text-lg flex items-center gap-2 shadow-lg">
                Get started with us <FiArrowRight />
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="border-2 border-purple-600 text-purple-600 px-8 py-3 rounded-full font-semibold text-lg flex items-center gap-2 bg-white hover:bg-purple-50">
                Start learning <FiPlay />
              </motion.button>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-8 flex items-center gap-2 text-sm text-gray-500 justify-center lg:justify-start">
              <span className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <img key={i} src={`https://randomuser.me/api/portraits/${i % 2 === 0 ? 'women' : 'men'}/${i}.jpg`}
                    className="w-8 h-8 rounded-full border-2 border-white" alt="Student" />
                ))}
              </span>
              <span>Trusted by <strong>15,000+</strong> companies</span>
            </motion.div>
          </motion.div>

          {/* RIGHT SIDE - WORKING IMAGE (UNSPLASH) */}
          <motion.div
            variants={imageVariants}
            initial="hidden"
            animate="visible"
            className="flex-1 flex justify-center"
          >
            <div className="relative bg-gradient-to-tr from-purple-500 to-indigo-500 rounded-2xl p-1 shadow-2xl">
              <div className="bg-white rounded-xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500"
                  alt="Students studying"
                  className="w-full max-w-md h-auto object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;