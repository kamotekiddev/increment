/** Day labels in week order; the index is the bit in the days bitmask (Monday = bit 0). */
export const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** The order days are shown in: Sunday first, like a calendar. Entries index `DAY_LABELS`, so storage is unchanged. */
export const DISPLAY_ORDER = [6, 0, 1, 2, 3, 4, 5] as const;

/** Pure: whether the day at `index` (0 = Monday) is set in the bitmask. */
export function isDaySet(mask: number, index: number): boolean {
  return (mask & (1 << index)) !== 0;
}

/** Pure: the bitmask with the day at `index` switched on or off. */
export function toggleDay(mask: number, index: number): number {
  return mask ^ (1 << index);
}

/** Pure: the set days with Sunday first, e.g. "Sun · Mon · Thu", or "No days". */
export function daysLabel(mask: number): string {
  const set = DISPLAY_ORDER.filter((i) => isDaySet(mask, i)).map((i) => DAY_LABELS[i]);
  return set.length === 0 ? "No days" : set.join(" · ");
}

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** Pure: the full name of the day at `index` (0 = Monday), for a screen reader. */
export function dayName(index: number): string {
  return DAY_NAMES[index];
}

/** Pure: the set days in full, Sunday first, e.g. "Sunday, Monday and Thursday", or "No days". */
export function daysSpoken(mask: number): string {
  const set = DISPLAY_ORDER.filter((i) => isDaySet(mask, i)).map(dayName);
  if (set.length === 0) return "No days";
  if (set.length === 1) return set[0];
  return `${set.slice(0, -1).join(", ")} and ${set[set.length - 1]}`;
}
