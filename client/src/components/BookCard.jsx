import { Link } from 'react-router-dom';
import AddToListButton from './AddToListButton.jsx';

// Deterministic cover color from the book id, so each book keeps its look.
const COVERS = ['#2F4BDB', '#1F7A6B', '#B4423A', '#6B3FA0', '#C27A14', '#27506E', '#8A3B62', '#3F6B2A'];

export function coverColor(id) {
  const n = [...String(id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return COVERS[n % COVERS.length];
}

export default function BookCard({ book }) {
  const genreName = book.genre?.name;

  return (
    <article className="card">
      <Link to={`/books/${book.id}`} className="card-link">
      <div className="cover" style={{ background: coverColor(book.id) }}>
        <span className="cover-title">{book.title}</span>
      </div>
      <div className="card-body">
        <h3>{book.title}</h3>
        <p className="author">{book.author}</p>
        <div className="card-meta">
          {genreName && <span className="tag">{genreName}</span>}
          {typeof book.totalCopies === 'number' && (
            <span className="copies">
              {book.totalCopies} {book.totalCopies === 1 ? 'copy' : 'copies'}
            </span>
          )}
        </div>
      </div>
      </Link>
      <div className="card-actions">
        <AddToListButton book={book} />
      </div>
    </article>
  );
}
