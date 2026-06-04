import React from 'react';
import { Link } from 'react-router-dom';
import './Courses.css';

// Import images from assets folder
import reactImg from '../assets/courses/react.jpg';
import pythonImg from '../assets/courses/python.jpg';
import jsImg from '../assets/courses/javascript.jpg';
import javaImg from '../assets/courses/java.jpg';
import htmlcssImg from '../assets/courses/htmlcss.jpg';
import dsImg from '../assets/courses/datascience.jpg';
import mlImg from '../assets/courses/ml.jpg';
import cloudImg from '../assets/courses/cloud.jpg';

// Master data array for all courses
export const coursesData = [
  {
    id: 1,
    title: 'Web Development',
    instructor: 'Sarah Jenkins',
    duration: '10 Weeks',
    level: 'Beginner to Intermediate',
    desc: 'Build modern responsive websites using HTML, CSS, JavaScript, and React.',
    image: reactImg,
    skills: ['HTML5 & CSS3', 'Flexbox & Grid', 'JavaScript DOM', 'React Components', 'Responsive Layouts']
  },
  {
    id: 2,
    title: 'Python Programming',
    instructor: 'Dr. Charles Vance',
    duration: '8 Weeks',
    level: 'Beginner',
    desc: 'Master python coding from fundamentals to advanced scripting and object oriented principles.',
    image: pythonImg,
    skills: ['Variables & Types', 'Loops & Control', 'Functions & Modules', 'OOP in Python', 'File Operations']
  },
  {
    id: 3,
    title: 'Data Science',
    instructor: 'Sophia Patel',
    duration: '12 Weeks',
    level: 'Advanced',
    desc: 'Analyze, clean, and visualize complex data structures using Pandas, NumPy, and Matplotlib.',
    image: dsImg,
    skills: ['Python Data Stack', 'Data Cleaning', 'Data Visualization', 'Statistical Analysis', 'Intro to Modeling']
  },
  {
    id: 4,
    title: 'Artificial Intelligence',
    instructor: 'Prof. David Karr',
    duration: '12 Weeks',
    level: 'Advanced',
    desc: 'Understand deep neural networks, machine learning models, and cognitive computing concepts.',
    image: mlImg,
    skills: ['Neural Networks', 'Supervised Learning', 'Natural Language Processing', 'Deep Learning Frameworks', 'AI Ethics']
  },
  {
    id: 5,
    title: 'HTML & CSS',
    instructor: 'Jane Doe',
    duration: '6 Weeks',
    level: 'Beginner',
    desc: 'Learn the foundational languages of the web to structure and style modern websites from scratch.',
    image: htmlcssImg,
    skills: ['Semantic HTML', 'CSS Selectors', 'Box Model', 'Flexbox Alignment', 'Basic Transitions']
  },
  {
    id: 6,
    title: 'JavaScript',
    instructor: 'Alex Mercer',
    duration: '8 Weeks',
    level: 'Intermediate',
    desc: 'Master the programming language of the browser. Understand functions, arrays, DOM, and ES6+ features.',
    image: jsImg,
    skills: ['ES6+ Features', 'DOM Manipulation', 'Event Listeners', 'Asynchronous JS', 'API Data Fetching']
  },
  {
    id: 7,
    title: 'React JS',
    instructor: 'Emily Rodriguez',
    duration: '10 Weeks',
    level: 'Intermediate',
    desc: 'Build highly interactive single page applications using components, state, hooks, and routing.',
    image: reactImg,
    skills: ['Components & JSX', 'Props & State', 'React Hooks', 'React Router', 'Form Management']
  },
  {
    id: 8,
    title: 'Python',
    instructor: 'Dr. Charles Vance',
    duration: '8 Weeks',
    level: 'Beginner',
    desc: 'Learn basic scripting, variables, loop structures, and advanced object-oriented features in Python.',
    image: pythonImg,
    skills: ['Variables & Data Types', 'Loops & Decisions', 'Functions', 'Object-Oriented Coding', 'Exception Handling']
  },
  {
    id: 9,
    title: 'Java',
    instructor: 'Michael Cole',
    duration: '10 Weeks',
    level: 'Intermediate',
    desc: 'Master fundamentals of Java programming. Build application architectures, backend databases, and OOP models.',
    image: javaImg,
    skills: ['Java Syntax', 'Classes & Interfaces', 'Exception Handling', 'Collections Framework', 'File I/O Streams']
  },
  {
    id: 10,
    title: 'Machine Learning',
    instructor: 'Prof. David Karr',
    duration: '12 Weeks',
    level: 'Advanced',
    desc: 'Build models to predict futures, perform regression, cluster data points, and understand neural networks.',
    image: mlImg,
    skills: ['Regression & Classification', 'Clustering Algorithms', 'Feature Engineering', 'Model Tuning', 'TensorFlow Basics']
  },
  {
    id: 11,
    title: 'Cloud Computing',
    instructor: 'Ryan Reynolds',
    duration: '8 Weeks',
    level: 'Intermediate',
    desc: 'Learn virtual networking, cloud systems databases, microservices, containerization, and AWS architecture.',
    image: cloudImg,
    skills: ['AWS Services', 'Docker Containerization', 'Cloud Storage', 'Microservices Architecture', 'CI/CD Pipelines']
  }
];

const Courses = () => {
  // Filter out the specific 8 courses requested for Courses Page:
  // HTML & CSS, JavaScript, React JS, Python, Java, Data Science, Machine Learning, Cloud Computing
  const displayCourses = coursesData.filter(course => 
    [5, 6, 7, 8, 9, 3, 10, 11].includes(course.id)
  );

  return (
    <div className="courses-page section">
      <div className="container">
        <h1 className="section-title">All Courses</h1>
        <p className="courses-subtitle">
          Browse our high-quality courses curated by industry experts. Click "Learn More" to view full details.
        </p>
        <div className="grid grid-4">
          {displayCourses.map((course) => (
            <div className="card" key={course.id}>
              <img src={course.image} alt={course.title} className="card-img" />
              <div className="card-content">
                <h3 className="card-title">{course.title}</h3>
                <p className="card-desc">{course.desc}</p>
                <Link to={`/courses/${course.id}`} className="btn btn-outline card-btn">
                  Learn More
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Courses;
