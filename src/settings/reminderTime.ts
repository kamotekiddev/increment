/** A local Date today at `minutes` after midnight, to format a time of day. */
export function dateAtMinutes(minutes: number, base: Date = new Date()): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), Math.floor(minutes / 60), minutes % 60);
}

/** The time in the phone's own 12- or 24-hour format ("6:00 PM" or "18:00"). */
export function formatReminderTime(minutes: number): string {
  return dateAtMinutes(minutes).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
