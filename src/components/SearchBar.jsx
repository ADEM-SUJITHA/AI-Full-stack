import React from 'react';

const SearchBar = ({ placeholder = 'Search...', onSearch }) => {
  const [query, setQuery] = React.useState('');

  const handleSubmit = e => {
    e.preventDefault();
    if (onSearch) onSearch(query);
  };

  return (
    <form className='search-bar' onSubmit={handleSubmit}>
      <input
        type='text'
        placeholder={placeholder}
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      <button type='submit'>Search</button>
    </form>
  );
};

export default SearchBar;
