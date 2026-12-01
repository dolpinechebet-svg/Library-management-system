import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { TOKEN_KEY, USER_KEY, friendlyError, getErrorMessage, notifyAuthChange } from '../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(getErrorMessage(data, 'Registration failed. Please try again.'));

      // The API returns a token on register, so the new user is logged in straight away.
      localStorage.setItem(TOKEN_KEY, data.accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      notifyAuthChange();
      navigate(from, { replace: true });
    } catch (err) {
      setError(friendlyError(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Create an account</h1>
      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Name</span>
          <input type="text" name="name" value={form.name} onChange={handleChange}
            autoComplete="name" maxLength={100} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" name="email" value={form.email} onChange={handleChange}
            autoComplete="email" required />
        </label>
        <label className="field">
          <span>Password (8+ characters)</span>
          <input type="password" name="password" value={form.password} onChange={handleChange}
            autoComplete="new-password" minLength={8} maxLength={72} required />
        </label>
        <label className="field">
          <span>Confirm password</span>
          <input type="password" name="confirm" value={form.confirm} onChange={handleChange}
            autoComplete="new-password" minLength={8} maxLength={72} required />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Register'}
        </button>
      </form>
      <p className="form-foot">Already registered? <Link to="/login" state={location.state}>Log in</Link></p>
    </div>
  );
}
