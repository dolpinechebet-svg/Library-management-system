import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { TOKEN_KEY, USER_KEY, friendlyError, getErrorMessage, notifyAuthChange } from '../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.trim(), password: form.password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(getErrorMessage(data, 'Login failed. Please try again.'));

      localStorage.setItem(TOKEN_KEY, data.accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      notifyAuthChange();
      navigate(from, { replace: true });
    } catch (err) {
      setError(friendlyError(err, 'Login failed.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Log in</h1>
      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Email</span>
          <input type="email" name="email" value={form.email} onChange={handleChange}
            autoComplete="email" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" name="password" value={form.password} onChange={handleChange}
            autoComplete="current-password" minLength={8} required />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="form-foot">New here? <Link to="/register" state={location.state}>Create an account</Link></p>
    </div>
  );
}
