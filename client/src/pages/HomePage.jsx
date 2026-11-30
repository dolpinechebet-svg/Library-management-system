import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function HomePage() {
  // Shared filter state, owned here and passed down.
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sort, setSort] = useState('title'); // stretch: 'title' | 'author'

  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/genres`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setGenres(Array.isArray(data) ? data : data.data ?? []))
      .catch(() => {}); // the filter just stays empty if genres fail to load
    return () => controller.abort();
  }, []);

  const hasFilters = Boolean(search || genreId);

  return (
    <>
      <h1 className="page-title">Find your next read</h1>

      <div className="toolbar">
        <SearchBar onSearch={setSearch} />

        <label className="field">
          <span>Genre</span>
          <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="title">Title</option>
            <option value="author">Author</option>
          </select>
        </label>
      </div>

      <BookGrid
        genreId={genreId}
        search={search}
        sort={sort}
        hasFilters={hasFilters}
        onClearFilters={() => { setGenreId(''); setSearch(''); }}
      />
    </>
  );
}
