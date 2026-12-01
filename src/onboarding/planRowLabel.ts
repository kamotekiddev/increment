import { DISPLAY_ORDER, isDaySet } from "@/routines/routineDays";

/** Spoken day names, indexed like `DAY_LABELS` (Monday = 0). */
export const FULL_DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** Pure: the set days spelled out for a screen reader, Sunday first: "Monday and Thursday", or "no days". */
export function fullDaysLabel(mask: number): string {
  const names = DISPLAY_ORDER.filter((i) => isDaySet(mask, i)).map((i) => FULL_DAY_NAMES[i]);
  if (names.length === 0) return "no days";
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Pure: "1 exercise", "4 exercises". */
export function exerciseCountLabel(count: number): string {
  return `${count} ${count === 1 ? "exercise" : "exercises"}`;
}

/** Pure: the one spoken line for a plan row (Your plan, Quick start, Routines): "Upper, Monday and Thursday, 4 exercises". */
export function planRowLabel(row: { name: string; days: number; exerciseCount: number }): string {
  return `${row.name}, ${fullDaysLabel(row.days)}, ${exerciseCountLabel(row.exerciseCount)}`;
}
