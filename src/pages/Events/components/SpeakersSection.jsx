import React from 'react';
import SpeakerCard from './SpeakerCard';

const speakers = [
  {
    id: 1,
    name: 'Alex Johnson',
    designation: 'Senior Frontend Engineer',
    company: 'TechCorp',
    image: 'https://via.placeholder.com/150x150?text=Alex+Johnson',
    social: [
      { platform: 'twitter', url: '#' },
      { platform: 'linkedin', url: '#' },
      { platform: 'github', url: '#' },
    ],
  },
  {
    id: 2,
    name: 'Dr. Maria Garcia',
    designation: 'Data Science Lead',
    company: 'DataInc',
    image: 'https://via.placeholder.com/150x150?text=Maria+Garcia',
    social: [
      { platform: 'twitter', url: '#' },
      { platform: 'linkedin', url: '#' },
    ],
  },
  {
    id: 3,
    name: 'Prof. David Lee',
    designation: 'AI Ethics Professor',
    company: 'University of AI',
    image: 'https://via.placeholder.com/150x150?text=David+Lee',
    social: [
      { platform: 'twitter', url: '#' },
      { platform: 'linkedin', url: '#' },
      { platform: 'website', url: '#' },
    ],
  },
];

const SpeakersSection = () => {
  return (
    <section className='speakers-section'>
      <h2>Featured Speakers</h2>
      <div className='speakers-grid'>
        {speakers.map(speaker => (
          <SpeakerCard key={speaker.id} speaker={speaker} />
        ))}
      </div>
    </section>
  );
};

export default SpeakersSection;
