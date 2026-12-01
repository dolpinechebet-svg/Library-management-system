import { useReadingList } from '../context/ReadingListContext.jsx';

export default function AddToListButton({ book }) {
  const { isInList, addBook, removeBook } = useReadingList();
  const inList = isInList(book.id);

  return (
    <button
      type="button"
      className={inList ? 'list-btn in-list' : 'list-btn'}
      aria-pressed={inList}
      onClick={() => (inList ? removeBook(book.id) : addBook(book))}
    >
      {inList ? '✓ In reading list' : '+ Reading list'}
    </button>
  );
}
