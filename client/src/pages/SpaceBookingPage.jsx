import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TOKEN_KEY, clearSession, friendlyError, getErrorMessage } from '../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

// Used only if GET /spaces is unavailable, so the form is still usable.
const FALLBACK_SPACES = [
  { id: 1, name: 'Study Room A' },
  { id: 2, name: 'Study Room B' },
  { id: 3, name: 'Quiet Reading Hall' },
  { id: 4, name: 'Computer Lab' },
];

const todayISO = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

export default function SpaceBookingPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [spaces, setSpaces] = useState([]);
  const [usingFallback, setUsingFallback] = useState(false);
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/spaces`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('no spaces endpoint');
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.data ?? [];
        if (list.length === 0) throw new Error('empty');
        setSpaces(list);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setSpaces(FALLBACK_SPACES);
        setUsingFallback(true);
      });
    return () => controller.abort();
  }, []);

  const handleChange = (e) => {
    setSuccess('');
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  function validate() {
    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      return 'Please fill in every field.';
    }
    if (form.endTime <= form.startTime) return 'End time must be after the start time.';
    if (form.date < todayISO()) return 'Pick today or a future date.';
    if (form.date === todayISO()) {
      const now = new Date().toTimeString().slice(0, 5);
      if (form.startTime < now) return 'That start time has already passed.';
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const problem = validate();
    if (problem) { setError(problem); return; }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
        },
        body: JSON.stringify({
          spaceId: Number.isNaN(Number(form.spaceId)) ? form.spaceId : Number(form.spaceId),
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        // Token rejected (expired or invalid): send them to log in again.
        clearSession();
        navigate('/login', { replace: true, state: { from: location } });
        return;
      }
      if (!res.ok) throw new Error(getErrorMessage(data, 'Could not create the booking.'));

      const name = spaces.find((s) => String(s.id) === form.spaceId)?.name ?? 'the space';
      setSuccess(`Booked ${name} on ${form.date}, ${form.startTime}–${form.endTime}.`);
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
    } catch (err) {
      setError(friendlyError(err, 'Could not create the booking.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-card wide">
      <h1>Book a space</h1>
      <p className="muted">Reserve a study room or reading area.</p>

      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Space</span>
          <select name="spaceId" value={form.spaceId} onChange={handleChange} required>
            <option value="" disabled>Choose a space…</option>
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Date</span>
          <input type="date" name="date" value={form.date} min={todayISO()} onChange={handleChange} required />
        </label>

        <div className="row">
          <label className="field">
            <span>Start time</span>
            <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
          </label>
          <label className="field">
            <span>End time</span>
            <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
          </label>
        </div>

        {usingFallback && (
          <p className="form-note">Showing a default list of spaces because the server's space list couldn't be loaded.</p>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        {success && <p className="form-success" role="status">{success}</p>}

        <button className="btn" type="submit" disabled={submitting || spaces.length === 0}>
          {submitting ? 'Booking…' : 'Book space'}
        </button>
      </form>
    </div>
  );
}
