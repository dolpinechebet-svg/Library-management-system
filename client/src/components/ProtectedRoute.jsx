import { Navigate, useLocation } from 'react-router-dom';
import { TOKEN_KEY, isTokenExpired } from '../auth.js';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const token = localStorage.getItem(TOKEN_KEY);

  if (!token || isTokenExpired(token)) {
    // Remember where they were headed so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
