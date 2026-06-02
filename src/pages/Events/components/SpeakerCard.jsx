import React from 'react';

const SpeakerCard = ({ speaker }) => {
  return (
    <div className='speaker-card'>
      <img src={speaker.image} alt={speaker.name} className='speaker-image' />
      <h3>{speaker.name}</h3>
      <p className='speaker-designation'>{speaker.designation}</p>
      <p className='speaker-company'>{speaker.company}</p>
      <div className='speaker-social'>
        {speaker.social.map(social => (
          <a
            key={social.platform}
            href={social.url}
            className={`social-icon ${social.platform}`}
            target='_blank'
            rel='noopener noreferrer'
          >
            {social.platform.charAt(0).toUpperCase() + social.platform.slice(1)}
          </a>
        ))}
      </div>
    </div>
  );
};

export default SpeakerCard;
