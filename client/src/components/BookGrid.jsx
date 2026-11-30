import { useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_LIMIT = 100;

function SkeletonGrid() {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading books">
      {Array.from({ length: 8 }, (_, i) => (
        <div className="card skeleton" key={i}>
          <div className="cover shimmer" />
          <div className="card-body">
            <div className="line shimmer" style={{ width: '80%' }} />
            <div className="line shimmer" style={{ width: '55%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BookGrid({ genreId, search, sort, hasFilters, onClearFilters }) {
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'success'
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: String(PAGE_LIMIT) }); // API max is 100
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);
    const qs = params.toString();

    setStatus('loading');
    fetch(`${API_URL}/books?${qs}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        // API shape: { data, total, page, limit, totalPages }
        const list = Array.isArray(data) ? data : data.data ?? [];
        setBooks(list);
        setTotal(Array.isArray(data) ? list.length : data.total ?? list.length);
        setStatus('success');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return; // superseded by a newer request
        setStatus('error');
      });

    return () => controller.abort();
  }, [genreId, search, retryCount]);

  // Stretch: client-side sort by title or author.
  const sorted = useMemo(
    () => [...books].sort((a, b) => String(a[sort] ?? '').localeCompare(String(b[sort] ?? ''))),
    [books, sort]
  );

  if (status === 'loading') return <SkeletonGrid />;

  if (status === 'error') {
    return (
      <div className="state" role="alert">
        <h2>Couldn’t load books</h2>
        <p>Check your connection and that the server is running, then try again.</p>
        <button className="btn" onClick={() => setRetryCount((c) => c + 1)}>Try again</button>
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="state">
        <h2>{hasFilters ? 'No books match your search' : 'The catalog is empty'}</h2>
        <p>
          {hasFilters
            ? 'Try a different title, author or genre.'
            : 'Books will show up here once they are added.'}
        </p>
        {hasFilters && <button className="btn" onClick={onClearFilters}>Clear filters</button>}
      </div>
    );
  }

  return (
    <>
      <p className="count" aria-live="polite">
        {total > sorted.length
          ? `Showing the first ${sorted.length} of ${total} books. Narrow your search to see the rest.`
          : `${total} ${total === 1 ? 'book' : 'books'}`}
      </p>
      <div className="grid">
        {sorted.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );
}
