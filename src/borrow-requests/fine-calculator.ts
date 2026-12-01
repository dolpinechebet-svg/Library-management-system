export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new Error('Fine rate must be a non-negative number');
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const due = new Date(
    dueDate.getFullYear(),
    dueDate.getMonth(),
    dueDate.getDate(),
  ).getTime();
  const returned = new Date(
    returnDate.getFullYear(),
    returnDate.getMonth(),
    returnDate.getDate(),
  ).getTime();

  const lateDays = Math.max(0, Math.ceil((returned - due) / millisecondsPerDay));
  return lateDays * ratePerDay;
}
