export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The parts of a stored local `YYYY-MM-DD`, split by hand so it is never read as UTC. */
function dateParts(date: string): { year: number; month: number; day: number } {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

/** `12 Nov`: a date label without its weekday. */
export function shortDateLabel(date: string): string {
  const { month, day } = dateParts(date);
  return `${day} ${MONTHS[month - 1].slice(0, 3)}`;
}

/** `Thu, 12 Nov` */
export function dateLabel(date: string): string {
  const { year, month, day } = dateParts(date);
  const weekday = new Date(year, month - 1, day).getDay();
  return `${WEEKDAYS[weekday]}, ${shortDateLabel(date)}`;
}

/** `November 2026` */
export function monthTitle(date: string): string {
  const { year, month } = dateParts(date);
  return `${MONTHS[month - 1]} ${year}`;
}
