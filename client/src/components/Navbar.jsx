import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { clearSession, useAuth } from '../auth.js';

export default function Navbar() {
  const { count } = useReadingList();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    navigate('/');
  }

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main">
        <Link to="/" className="brand">Library Catalog</Link>

        <div className="nav-links">
          <NavLink to="/" end>Catalog</NavLink>
          <NavLink to="/reading-list">
            Reading list
            <span className="badge" aria-label={`${count} books in your reading list`}>{count}</span>
          </NavLink>
          <NavLink to="/book-space">Book a space</NavLink>
        </div>

        <div className="nav-auth">
          {token ? (
            <>
              {user?.name && <span className="nav-user">Hi, {user.name}</span>}
              <button type="button" className="nav-btn" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register" className="nav-cta">Register</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
