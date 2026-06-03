import { useState } from "react";

// Mock curricula mapped to specific courses, with a fallback
const CURRICULA = {
  "tech-001": [
    { title: "Module 1: Frontend Fundamentals", lectures: ["HTML5 & Semantics", "CSS3 Grid & Flexbox", "Tailwind CSS Layouts", "JavaScript Basics"] },
    { title: "Module 2: Advanced React", lectures: ["React Components & Props", "Hooks (useState, useEffect)", "Context API & useReducer", "React Router Integration"] },
    { title: "Module 3: Backend & Database", lectures: ["Node.js & Express basics", "REST API Development", "MongoDB & Mongoose Schemas", "JWT Authentication"] },
  ],
  "tech-002": [
    { title: "Module 1: Python Basics", lectures: ["Variables & Data Types", "Control Flows & Loops", "Functions & Modules", "File Handling"] },
    { title: "Module 2: Object-Oriented Python", lectures: ["Classes and Objects", "Inheritance & Polymorphism", "Exceptions Handling", "Decorators & Generators"] },
    { title: "Module 3: Automation & Scripting", lectures: ["Web Scraping with BeautifulSoup", "Working with APIs", "Automation Scripts", "Database Integration"] },
  ],
  "tech-003": [
    { title: "Module 1: Java Basics & Syntax", lectures: ["Java JVM/JRE Architecture", "Data Types & Operators", "Control Statements", "Arrays & Strings"] },
    { title: "Module 2: Object-Oriented Java", lectures: ["Classes & Constructors", "Inheritance & Interfaces", "Polymorphism & Abstraction", "Java Packages"] },
    { title: "Module 3: Advanced Concepts", lectures: ["Exception Handling", "Java Collections Framework", "Multithreading", "Java JDBC Database Connections"] },
  ],
  "non-001": [
    { title: "Module 1: Verbal & Non-Verbal Skills", lectures: ["Body Language & Tone", "Active Listening", "Articulation & Clarity", "Public Speaking Confidence"] },
    { title: "Module 2: Professional Communication", lectures: ["Email Writing Etiquette", "Presentation Structure", "Resume Writing", "Group Discussions"] },
  ],
  "non-002": [
    { title: "Module 1: Quantitative Aptitude", lectures: ["Number System & Percentages", "Profit, Loss & Discount", "Ratio, Proportion & Mixture", "Time, Speed & Distance"] },
    { title: "Module 2: Analytical & Data Solving", lectures: ["Permutations & Probability", "Data Interpretation Charts", "Sequences & Series", "Algebra Fundamentals"] },
  ],
  "non-003": [
    { title: "Module 1: Logical Reasoning", lectures: ["Blood Relations", "Seating Arrangements", "Syllogisms & Venn Diagrams", "Coding-Decoding & Direction Sense"] },
    { title: "Module 2: Critical Thinking", lectures: ["Statement & Assumptions", "Cause & Effect Analysis", "Data Sufficiency", "Puzzles"] },
  ],
  "intern-001": [
    { title: "Module 1: Data Analytics Core", lectures: ["Data Cleaning in Excel/SQL", "Exploratory Data Analysis", "Tableau/Power BI Dashboards"] },
    { title: "Module 2: Live Mentored Project", lectures: ["Requirement Gathering", "Data Modeling & Insights", "Stakeholder Presentation Prep", "Internship Report Writing"] },
  ],
};

const DEFAULT_LEARNING_POINTS = [
  "Build strong fundamental skills with real-world case studies.",
  "Gain hands-on experience through interactive exercises and mini-projects.",
  "Access industry-aligned study materials and downloadable resources.",
  "Earn a verified completion certificate to share with recruiters."
];

const INSTRUCTORS = [
  { name: "Dr. Alisha Roy", role: "Principal Tech Lead at Brillon", avatar: "👩‍💻" },
  { name: "Rahul Sharma", role: "Sr. Communication Consultant", avatar: "👨‍💼" },
  { name: "Nikhil Kapoor", role: "Data Science Mentor", avatar: "📊" },
];

export default function CourseDetailsModal({ course, onClose }) {
  const [activeTab, setActiveTab] = useState("curriculum"); // "curriculum" or "about"
  const [enrolled, setEnrolled] = useState(false);
  const [openModuleIndex, setOpenModuleIndex] = useState(0);

  if (!course) return null;

  // Retrieve course curriculum or fallback
  const syllabus = CURRICULA[course.id] || [
    { title: "Module 1: Introduction", lectures: ["Course Overview", "Setting up Environment", "First Practical Exercise"] },
    { title: "Module 2: Advanced Topics", lectures: ["Deep Dive Concepts", "Industry Best Practices", "Building a Capstone Project"] },
  ];

  // Select instructor based on category
  let instructor = INSTRUCTORS[0];
  if (course.category === "non-technical") instructor = INSTRUCTORS[1];
  else if (course.category === "internship") instructor = INSTRUCTORS[2];

  const handleEnroll = () => {
    setEnrolled(true);
    // Simulate API enrollment or toast
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Modal Container */}
      <div
        className="relative bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-gray-100 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header/Hero */}
        <div
          className="p-6 sm:p-8 text-white relative flex-shrink-0"
          style={{
            background: course.category === "technical"
              ? "linear-gradient(135deg, #A435F0 0%, #8710D8 100%)"
              : course.category === "non-technical"
              ? "linear-gradient(135deg, #D97706 0%, #B45309 100%)"
              : "linear-gradient(135deg, #059669 0%, #047857 100%)",
          }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Meta Line */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs uppercase font-bold tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full">
              {course.categoryLabel || course.category}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
            <span className="text-xs font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
              {course.level}
            </span>
          </div>

          {/* Course Name */}
          <h2 id="modal-title" className="text-xl sm:text-2xl font-extrabold mb-3 leading-tight pr-8">
            {course.name}
          </h2>

          {/* Course Info Row */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-white/90">
            <div className="flex items-center gap-1">
              <span>🕒</span>
              <span className="font-semibold">{course.duration}</span>
            </div>
            {course.rating && (
              <div className="flex items-center gap-1">
                <span>⭐</span>
                <span className="font-semibold">{course.rating} / 5</span>
              </div>
            )}
            {course.students && (
              <div className="flex items-center gap-1">
                <span>👥</span>
                <span>{course.students.toLocaleString()} students</span>
              </div>
            )}
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-100 bg-gray-50 flex-shrink-0">
          <button
            onClick={() => setActiveTab("curriculum")}
            className={`flex-1 py-3 text-sm font-semibold text-center border-b-2 transition-all ${
              activeTab === "curriculum"
                ? "border-[#A435F0] text-[#A435F0] bg-white"
                : "border-transparent text-[#6A6F73] hover:text-[#1C1D1F]"
            }`}
          >
            Syllabus & Curriculum
          </button>
          <button
            onClick={() => setActiveTab("about")}
            className={`flex-1 py-3 text-sm font-semibold text-center border-b-2 transition-all ${
              activeTab === "about"
                ? "border-[#A435F0] text-[#A435F0] bg-white"
                : "border-transparent text-[#6A6F73] hover:text-[#1C1D1F]"
            }`}
          >
            About & Highlights
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === "curriculum" ? (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#1C1D1F]">Course Content ({syllabus.length} Modules)</h3>
              <div className="space-y-3">
                {syllabus.map((mod, idx) => {
                  const isOpen = openModuleIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-gray-150 rounded-xl overflow-hidden bg-white shadow-sm"
                    >
                      <button
                        onClick={() => setOpenModuleIndex(isOpen ? -1 : idx)}
                        className="w-full flex items-center justify-between p-4 font-semibold text-sm text-[#1C1D1F] bg-gray-50/50 hover:bg-gray-50 transition-colors text-left"
                      >
                        <span>{mod.title}</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className={`w-4 h-4 text-[#6A6F73] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {isOpen && (
                        <div className="p-4 border-t border-gray-150 space-y-2.5 bg-white animate-fade-in">
                          {mod.lectures.map((lecture, lIdx) => (
                            <div key={lIdx} className="flex items-center gap-2 text-xs text-[#6A6F73]">
                              <span className="w-5 h-5 rounded-full bg-[#F7F1FF] text-[#A435F0] flex items-center justify-center font-bold flex-shrink-0">
                                {lIdx + 1}
                              </span>
                              <span className="font-medium">{lecture}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#1C1D1F]">Course Overview</h3>
                <p className="text-sm text-[#6A6F73] leading-relaxed">
                  {course.description}
                </p>
              </div>

              {/* What You'll Learn */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#1C1D1F]">What You'll Learn</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DEFAULT_LEARNING_POINTS.map((pt, index) => (
                    <li key={index} className="flex items-start gap-2 text-xs text-[#6A6F73]">
                      <span className="text-[#059669] mt-0.5">✓</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Instructor */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-full border border-gray-200 flex items-center justify-center text-2xl shadow-sm flex-shrink-0">
                  {instructor.avatar}
                </div>
                <div>
                  <div className="text-xs text-[#6A6F73] font-medium">Instructor</div>
                  <div className="text-sm font-bold text-[#1C1D1F]">{instructor.name}</div>
                  <div className="text-xs text-[#6A6F73]">{instructor.role}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-gray-100 bg-white flex items-center justify-between gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#1C1D1F] bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
          
          {enrolled ? (
            <div className="flex items-center gap-2 text-[#059669] font-bold text-sm bg-green-50 px-4 py-2.5 rounded-xl border border-green-200 animate-fade-in">
              <span>✓ Enrolled Successfully</span>
            </div>
          ) : (
            <button
              onClick={handleEnroll}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-purple-200"
              style={{
                background: course.category === "technical"
                  ? "linear-gradient(135deg, #A435F0 0%, #8710D8 100%)"
                  : course.category === "non-technical"
                  ? "linear-gradient(135deg, #D97706 0%, #B45309 100%)"
                  : "linear-gradient(135deg, #059669 0%, #047857 100%)",
              }}
            >
              Enroll in Program
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
