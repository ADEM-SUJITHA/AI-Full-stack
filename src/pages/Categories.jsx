import React from 'react';
import { Link } from 'react-router-dom';
import './Categories.css';

// Import images from assets folder
import webCatImg from '../assets/categories/web.jpg';
import progCatImg from '../assets/categories/programming.jpg';
import aiCatImg from '../assets/categories/ai.jpg';
import dsCatImg from '../assets/categories/datascience.jpg';
import cloudCatImg from '../assets/categories/cloud.jpg';
import designCatImg from '../assets/categories/design.jpg';
import cyberCatImg from '../assets/categories/cyber.jpg';
import mobileCatImg from '../assets/categories/mobile.jpg';

// Master data array for categories
export const categoriesData = [
  {
    id: 1,
    name: 'Web Development',
    desc: 'Learn standard front-end and back-end web frameworks and scripting languages.',
    fullDesc: 'Learn the art and science of building websites. This domain covers HTML/CSS layouts, JavaScript interaction, modern front-end frameworks like React, server routing, and complete Full-stack architecture.',
    image: webCatImg,
    relatedCourses: ['HTML & CSS', 'JavaScript', 'React JS', 'Full Stack Bootcamp']
  },
  {
    id: 2,
    name: 'Programming Languages',
    desc: 'Master object-oriented programming, data structures, and algorithms in Java, Python, C++, and more.',
    fullDesc: 'Master the fundamental syntax, logic, algorithms, and OOP (Object-Oriented Programming) paradigms of various modern coding languages such as Python, Java, JavaScript, and C++.',
    image: progCatImg,
    relatedCourses: ['Java', 'Python', 'JavaScript', 'C++ Essentials']
  },
  {
    id: 3,
    name: 'Artificial Intelligence',
    desc: 'Dive into neural networks, natural language processing, machine learning models, and deep learning.',
    fullDesc: 'Dive into artificial intelligence, neural network logic, machine learning models, deep learning frameworks, and cognitive processing techniques such as NLP and computer vision.',
    image: aiCatImg,
    relatedCourses: ['Machine Learning', 'Deep Learning Basics', 'Natural Language Processing']
  },
  {
    id: 4,
    name: 'Data Science',
    desc: 'Analyze, process, and model data structures using statistical tools, pandas, NumPy, and clean datasets.',
    fullDesc: 'Process, clean, analyze, and visualize complex data resources. Master the python data stack, statistical methods, predictive modeling, and data presentation techniques.',
    image: dsCatImg,
    relatedCourses: ['Data Science Fundamentals', 'Pandas & NumPy', 'Data Visualization']
  },
  {
    id: 5,
    name: 'Cloud Computing',
    desc: 'Master cloud architecture, microservices, containerization, deployment, and server setups with AWS and Azure.',
    fullDesc: 'Learn how to deploy scalable applications on major networks like AWS, Microsoft Azure, and Google Cloud. Build setups using Docker containers, microservices, and serverless compute.',
    image: cloudCatImg,
    relatedCourses: ['Cloud Computing', 'AWS Core Services', 'Docker & Kubernetes']
  },
  {
    id: 6,
    name: 'UI/UX Design',
    desc: 'Create wireframes, prototypes, modern design layouts, and research user experiences in Figma.',
    fullDesc: 'Master wireframing, interactive prototyping, user research, typography, design systems, and visual hierarchy using modern design tools like Figma and Sketch.',
    image: designCatImg,
    relatedCourses: ['Figma UI Design', 'UX Research Fundamentals', 'Mobile Interface Design']
  },
  {
    id: 7,
    name: 'Cyber Security',
    desc: 'Protect data assets, learn security threat analysis, ethical hacking techniques, and network defense policies.',
    fullDesc: 'Protect digital assets, analyze networking protocols, understand security threat mechanics, perform ethical hacking, and configure robust firewalls and access controls.',
    image: cyberCatImg,
    relatedCourses: ['Network Security Essentials', 'Ethical Hacking Workshop', 'Cryptographic Basics']
  },
  {
    id: 8,
    name: 'Mobile App Development',
    desc: 'Build cross-platform mobile apps for Android and iOS devices using React Native, Flutter, and Swift.',
    fullDesc: 'Build native and cross-platform mobile applications for Android and iOS systems using modern frameworks like React Native, Flutter, Swift, and Android SDK.',
    image: mobileCatImg,
    relatedCourses: ['React Native Essentials', 'Flutter Bootcamp', 'iOS App Development']
  }
];

const Categories = () => {
  return (
    <div className="categories-page section">
      <div className="container">
        <h1 className="section-title">All Categories</h1>
        <p className="categories-subtitle">
          Explore our wide range of educational domains. Find the perfect subject area to expand your skills.
        </p>
        <div className="grid grid-4">
          {categoriesData.map((category) => (
            <Link to={`/categories/${category.id}`} className="card category-card" key={category.id}>
              <img src={category.image} alt={category.name} className="card-img" />
              <div className="card-content">
                <h3 className="card-title">{category.name}</h3>
                <p className="card-desc">{category.desc}</p>
                <span className="category-link">View Details →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Categories;
