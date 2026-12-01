import { daysSpoken } from "@/routines/routineDays";

/** Pure: "1 exercise", "4 exercises". */
export function exerciseCountLabel(count: number): string {
  return `${count} ${count === 1 ? "exercise" : "exercises"}`;
}

/** Pure: the one spoken line for a plan row (Your plan, Quick start, Routines): "Upper, Monday and Thursday, 4 exercises". */
export function planRowLabel(row: { name: string; days: number; exerciseCount: number }): string {
  return `${row.name}, ${daysSpoken(row.days)}, ${exerciseCountLabel(row.exerciseCount)}`;
}
