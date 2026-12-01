import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { TOKEN_KEY, clearSession, friendlyError, getErrorMessage, isTokenExpired } from '../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();
  const navigate = useNavigate();
  const location = useLocation();
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  async function requestBorrow() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || isTokenExpired(token)) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bookIds: books.map((b) => b.id) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { clearSession(); navigate('/login', { state: { from: location } }); return; }
      if (!res.ok) throw new Error(getErrorMessage(data, 'Could not submit the borrow request.'));

      clearList();
      setMessage({ type: 'success', text: 'Borrow request submitted.' });
    } catch (err) {
      setMessage({ type: 'error', text: friendlyError(err) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Your reading list</h1>

      {message.text && (
        <p className={message.type === 'success' ? 'form-success' : 'form-error'} role="status">
          {message.text}
        </p>
      )}

      {books.length === 0 ? (
        <div className="state">
          <h2>Your reading list is empty</h2>
          <p>Add books from the catalog and they will be saved here.</p>
          <Link to="/" className="btn">Browse the catalog</Link>
        </div>
      ) : (
        <>
          <ul className="list">
            {books.map((book) => (
              <li key={book.id} className="list-item">
                <div>
                  <Link to={`/books/${book.id}`}><strong>{book.title}</strong></Link>
                  <div className="author">{book.author}{book.genre ? ` · ${book.genre}` : ''}</div>
                </div>
                <button type="button" className="link-btn" onClick={() => removeBook(book.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="actions">
            <button className="btn" onClick={requestBorrow} disabled={submitting}>
              {submitting ? 'Submitting…' : `Request to borrow (${books.length})`}
            </button>
            <button className="btn btn-ghost" onClick={clearList}>Clear list</button>
          </div>
        </>
      )}
    </>
  );
}
