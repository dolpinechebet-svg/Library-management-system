import { useEffect, useState } from 'react';

const DELAY_MS = 400;

export default function SearchBar({ onSearch, placeholder = 'Search by title or author' }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(value.trim());
    }, DELAY_MS);

    // Cleanup: a new keystroke cancels the pending call.
    return () => clearTimeout(timer);
  }, [value, onSearch]);

  return (
    <label className="field field-grow">
      <span>Search</span>
      <div className="search-wrap">
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
        />
        {value && (
          <button type="button" className="clear" onClick={() => setValue('')} aria-label="Clear search">
            ×
          </button>
        )}
      </div>
    </label>
  );
}
