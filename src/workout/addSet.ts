import type { SetRow } from "./types";

/**
 * Appends one set to an exercise's rows for this workout only: the previous set's weight, unit and reps, not done
 * and not edited, so it follows edits above it like any untouched row. The routine's planned set count is never
 * touched. With no previous set there is nothing to copy and the rows come back unchanged.
 */
export function addSetRow<R extends SetRow>(rows: R[]): SetRow[] {
  const last = rows[rows.length - 1];
  if (!last) return rows;
  // A warm-up is not a working set to repeat: copy the last working set instead, when there is one.
  const previous = last.isWarmup ? ([...rows].reverse().find((r) => !r.isWarmup) ?? last) : last;
  return [...rows, { weight: previous.weight, unit: previous.unit, reps: previous.reps, done: false, edited: false }];
}
