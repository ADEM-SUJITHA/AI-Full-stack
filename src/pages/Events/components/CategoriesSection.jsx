import React from 'react';
import { Link } from 'react-router-dom';
import CategoryCard from './CategoryCard';

const categories = [
  { id: 1, name: 'Hackathon', icon: '🚀' },
  { id: 2, name: 'Workshop', icon: '🛠️' },
  { id: 3, name: 'Webinar', icon: '💻' },
  { id: 4, name: 'Bootcamp', icon: '📚' },
  { id: 5, name: 'Conference', icon: '🎤' },
  { id: 6, name: 'Summit', icon: '🏔️' }
];

const CategoriesSection = () => {
  return (
    <section className='categories-section'>
      <h2>Explore Event Categories</h2>
      <div className='categories-grid'>
        {categories.map(category => (
          <Link 
            key={category.id} 
            to={`/events?category=${category.name}`}
            className='category-link'
          >
            <CategoryCard category={category} />
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategoriesSection;
