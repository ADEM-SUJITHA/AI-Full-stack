import React from 'react';
import { Link } from 'react-router-dom';
import './Events.css';

// Import images from assets folder
import aiWorkshopImg from '../assets/events/ai-workshop.jpg';
import codingContestImg from '../assets/events/coding-contest.jpg';
import careerSeminarImg from '../assets/events/career-seminar.jpg';
import cloudWorkshopImg from '../assets/events/cloud-workshop.jpg';
import bootcampImg from '../assets/events/bootcamp.jpg';
import webinarImg from '../assets/events/webinar.jpg';

// Master data array for all events
export const eventsData = [
  {
    id: 1,
    name: 'AI Workshop',
    date: 'June 15, 2026',
    time: '2:00 PM - 5:00 PM IST',
    venue: 'Virtual Classroom 1 (Zoom)',
    speaker: 'Dr. Evelyn Harris (AI Researcher)',
    image: aiWorkshopImg,
    desc: 'An intensive interactive workshop focusing on Generative AI, prompt engineering, and building your first LLM-based application.'
  },
  {
    id: 2,
    name: 'Coding Contest',
    date: 'July 02, 2026',
    time: '10:00 AM - 4:00 PM IST',
    venue: 'SkillSphere Coding Arena (HackerRank)',
    speaker: 'SkillSphere Tech Committee',
    image: codingContestImg,
    desc: 'Showcase your algorithmic and debugging skills in our annual summer coding sprint. Win certificates and exciting internship opportunities.'
  },
  {
    id: 3,
    name: 'Career Seminar',
    date: 'July 18, 2026',
    time: '11:00 AM - 1:00 PM IST',
    venue: 'Main Seminar Hall / Zoom LiveStream',
    speaker: 'Marcus Sterling (HR Director, TechCorp)',
    image: careerSeminarImg,
    desc: 'Uncover strategies to stand out in tech recruitment. Learn resume optimization, interview prep, and networking essentials for modern students.'
  },
  {
    id: 4,
    name: 'Cloud Workshop',
    date: 'August 05, 2026',
    time: '3:00 PM - 6:00 PM IST',
    venue: 'Virtual Lab 4 (AWS Academy)',
    speaker: 'Vikram Mehta (Solutions Architect)',
    image: cloudWorkshopImg,
    desc: 'Get hands-on experience setting up AWS EC2 instances, configuring secure VPC routers, and deploying highly scalable container systems.'
  },
  {
    id: 5,
    name: 'Full Stack Bootcamp',
    date: 'August 20, 2026',
    time: '9:00 AM - 5:00 PM IST',
    venue: 'Tech Labs & Zoom Stream',
    speaker: 'Clarissa Vance (Senior Web Developer)',
    image: bootcampImg,
    desc: 'A full-day crash course covering database modeling with Mongo, express servers, React state interfaces, and deployment nodes.'
  },
  {
    id: 6,
    name: 'UI/UX Webinar',
    date: 'September 10, 2026',
    time: '5:00 PM - 7:00 PM IST',
    venue: 'Design Hub (Figma Community Link)',
    speaker: 'Lina Choi (Lead Product Designer)',
    image: webinarImg,
    desc: 'Learn the principles of wireframing, creating responsive components, variant states, interactive prototypes, and hands-on layouts in Figma.'
  }
];

const Events = () => {
  return (
    <div className="events-page section">
      <div className="container">
        <h1 className="section-title">All Events</h1>
        <p className="events-subtitle">
          Join our live learning webinars, tech meetups, and design bootcamps to broaden your practical understanding.
        </p>
        <div className="grid grid-3">
          {eventsData.map((event) => (
            <div className="card" key={event.id}>
              <img src={event.image} alt={event.name} className="card-img" />
              <div className="card-content">
                <h3 className="card-title">{event.name}</h3>
                <div className="event-date">
                  <span className="date-icon">📅</span> {event.date}
                </div>
                <p className="event-desc-short">{event.desc.substring(0, 80)}...</p>
                <Link to={`/events/${event.id}`} className="btn btn-primary card-btn">
                  Register Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Events;
