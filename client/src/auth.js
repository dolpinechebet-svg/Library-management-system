import { useMemo, useSyncExternalStore } from 'react';

export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';

// Lightweight pub/sub so components re-render when the token changes in this tab.
const listeners = new Set();

export function notifyAuthChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener('storage', listener); // other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

const read = (key) => () => localStorage.getItem(key);

/** Reactive view of the stored session: { token, user }. */
export function useAuth() {
  const token = useSyncExternalStore(subscribe, read(TOKEN_KEY));
  const rawUser = useSyncExternalStore(subscribe, read(USER_KEY));
  const user = useMemo(() => {
    try { return rawUser ? JSON.parse(rawUser) : null; } catch { return null; }
  }, [rawUser]);
  return { token, user };
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notifyAuthChange();
}

/** True when the JWT's exp claim is in the past (unreadable tokens count as valid). */
export function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

/** Nest sends { message: string | string[] }. Turn any failure into a readable string. */
export function getErrorMessage(data, fallback) {
  const m = data?.message;
  if (Array.isArray(m)) return m.join('. ');
  if (typeof m === 'string' && m) return m;
  return fallback;
}

export function friendlyError(err, fallback = 'Something went wrong.') {
  if (err instanceof TypeError) return 'Could not reach the server. Check your connection and try again.';
  return err?.message || fallback;
}
