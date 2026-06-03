// Mock course data – replace with real API calls when backend is ready
// Each course has a unique id for CRUD operations

export const mockCourses = [
  // ── TECHNICAL ───────────────────────────────────────────────────────────────
  {
    id: "tech-001",
    name: "Full Stack Development",
    category: "technical",
    categoryLabel: "Technical",
    badge: "#A435F0",
    duration: "4 Months",
    level: "Beginner",
    description:
      "Learn HTML, CSS, JavaScript, React, Node.js and MongoDB to build complete web applications from scratch.",
    image: null, // will be generated
    imageAlt: "Full Stack Development course illustration",
    rating: 4.8,
    students: 2340,
  },
  {
    id: "tech-002",
    name: "Python Programming",
    category: "technical",
    categoryLabel: "Technical",
    badge: "#A435F0",
    duration: "4 Months",
    level: "Beginner",
    description:
      "Learn Python programming from basics to advanced level including data structures, OOP, and automation.",
    image: null,
    imageAlt: "Python Programming course illustration",
    rating: 4.9,
    students: 3120,
  },
  {
    id: "tech-003",
    name: "Java Programming",
    category: "technical",
    categoryLabel: "Technical",
    badge: "#A435F0",
    duration: "4 Months",
    level: "Beginner",
    description:
      "Learn Core Java, OOPs, and build strong programming skills with real-world projects.",
    image: null,
    imageAlt: "Java Programming course illustration",
    rating: 4.7,
    students: 1890,
  },

  // ── NON-TECHNICAL ────────────────────────────────────────────────────────────
  {
    id: "non-001",
    name: "Communication Skills",
    category: "non-technical",
    categoryLabel: "Non-Technical",
    badge: "#F59E0B",
    duration: "1 Month",
    level: "Beginner",
    description:
      "Improve communication, presentation and interpersonal skills for professional success.",
    image: null,
    imageAlt: "Communication Skills course illustration",
    rating: 4.6,
    students: 1540,
  },
  {
    id: "non-002",
    name: "Aptitude",
    category: "non-technical",
    categoryLabel: "Non-Technical",
    badge: "#F59E0B",
    duration: "1 Month",
    level: "Beginner",
    description:
      "Prepare for aptitude tests and improve problem-solving, quantitative and logical abilities.",
    image: null,
    imageAlt: "Aptitude course illustration",
    rating: 4.5,
    students: 2210,
  },
  {
    id: "non-003",
    name: "Reasoning",
    category: "non-technical",
    categoryLabel: "Non-Technical",
    badge: "#F59E0B",
    duration: "1 Month",
    level: "Beginner",
    description:
      "Improve logical reasoning and analytical thinking skills for competitive exams and placements.",
    image: null,
    imageAlt: "Reasoning course illustration",
    rating: 4.4,
    students: 1870,
  },

  // ── INTERNSHIP ───────────────────────────────────────────────────────────────
  {
    id: "intern-001",
    name: "Data Analytics Internship",
    category: "internship",
    categoryLabel: "Internship",
    badge: "#10B981",
    duration: "2 Months",
    level: "Intermediate",
    description:
      "Work on real-world data analytics projects and gain practical industry experience with mentorship.",
    image: null,
    imageAlt: "Data Analytics Internship illustration",
    rating: 4.9,
    students: 845,
  },
];

export default mockCourses;
