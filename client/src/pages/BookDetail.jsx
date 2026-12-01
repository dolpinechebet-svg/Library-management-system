import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { coverColor } from '../components/BookCard.jsx';
import AddToListButton from '../components/AddToListButton.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'notfound' | 'success'
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    fetch(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) { setStatus('notfound'); return null; }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        setBook(data);
        setStatus('success');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    return () => controller.abort();
  }, [id, retryCount]);

  const back = <Link to="/" className="back">← Back to catalog</Link>;

  if (status === 'loading') {
    return (
      <>
        {back}
        <div className="detail" aria-busy="true">
          <div className="detail-cover shimmer" />
          <div className="detail-info">
            <div className="line shimmer" style={{ width: '60%', height: 36 }} />
            <div className="line shimmer" style={{ width: '35%' }} />
            <div className="line shimmer" style={{ width: '90%' }} />
            <div className="line shimmer" style={{ width: '85%' }} />
          </div>
        </div>
      </>
    );
  }

  if (status === 'notfound') {
    return (
      <div className="state">
        <h2>Book not found</h2>
        <p>It may have been removed from the catalog.</p>
        <Link to="/" className="btn">Browse the catalog</Link>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="state" role="alert">
        <h2>Couldn’t load this book</h2>
        <p>Check your connection and try again.</p>
        <button className="btn" onClick={() => setRetryCount((c) => c + 1)}>Try again</button>
      </div>
    );
  }

  const rows = [
    ['Genre', book.genre?.name],
    ['ISBN', book.isbn],
    ['Copies in library', book.totalCopies],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '');

  return (
    <>
      {back}
      <article className="detail">
        <div className="detail-cover" style={{ background: coverColor(book.id) }}>
          <span className="cover-title">{book.title}</span>
        </div>
        <div className="detail-info">
          <h1>{book.title}</h1>
          <p className="author big">by {book.author}</p>
          <div className="actions"><AddToListButton book={book} /></div>
          <dl className="facts">
            {rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
      </article>
    </>
  );
}
