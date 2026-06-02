import React from 'react';

const CategoryCard = ({ category }) => {
  return (
    <div className='category-card'>
      <div className='category-icon'>{category.icon}</div>
      <h3>{category.name}</h3>
    </div>
  );
};

export default CategoryCard;
