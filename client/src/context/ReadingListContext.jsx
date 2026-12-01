import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { useAuth } from '../auth.js';

const GUEST_KEY = 'readingList:guest';
const keyFor = (userId) => (userId ? `readingList:user:${userId}` : GUEST_KEY);

function load(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mergeBooks(base, extra) {
  const seen = new Set(base.map((b) => b.id));
  return [...base, ...extra.filter((b) => !seen.has(b.id))];
}

// State is { books, storageKey } so the list and the key it persists under
// always change together (no window where one user's list is saved under another's key).
export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.books.some((b) => b.id === action.book.id)) return state; // no duplicates
      return { ...state, books: [...state.books, action.book] };
    case 'REMOVE_BOOK':
      return { ...state, books: state.books.filter((b) => b.id !== action.id) };
    case 'CLEAR_LIST':
      return { ...state, books: [] };
    case 'SWITCH_OWNER': // login / logout: swap to another list
      return { storageKey: action.storageKey, books: action.books };
    default:
      return state;
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [state, dispatch] = useReducer(readingListReducer, userId, (id) => ({
    storageKey: keyFor(id),
    books: load(keyFor(id)),
  }));

  const stateRef = useRef(state);
  stateRef.current = state;
  const prevUserId = useRef(userId);

  // Restore on mount happens in the reducer initializer; this handles login/logout.
  useEffect(() => {
    if (prevUserId.current === userId) return;
    const wasGuest = prevUserId.current === null;
    prevUserId.current = userId;

    const storageKey = keyFor(userId);
    let books = load(storageKey);

    // Stretch: a guest who logs in keeps what they collected, merged into their account list.
    if (wasGuest && userId !== null) {
      books = mergeBooks(books, stateRef.current.books);
      localStorage.removeItem(GUEST_KEY);
    }
    dispatch({ type: 'SWITCH_OWNER', storageKey, books });
  }, [userId]);

  // Persist every change.
  useEffect(() => {
    try {
      localStorage.setItem(state.storageKey, JSON.stringify(state.books));
    } catch {
      /* storage full or blocked: the list still works for this session */
    }
  }, [state]);

  const addBook = useCallback((book) => {
    dispatch({
      type: 'ADD_BOOK',
      book: { id: book.id, title: book.title, author: book.author, genre: book.genre?.name ?? null },
    });
  }, []);
  const removeBook = useCallback((id) => dispatch({ type: 'REMOVE_BOOK', id }), []);
  const clearList = useCallback(() => dispatch({ type: 'CLEAR_LIST' }), []);

  const value = useMemo(
    () => ({
      books: state.books,
      count: state.books.length,
      addBook,
      removeBook,
      clearList,
      isInList: (id) => state.books.some((b) => b.id === id),
    }),
    [state.books, addBook, removeBook, clearList]
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return ctx;
}
