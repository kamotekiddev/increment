import { daysLabel, daysSpoken } from "./routineDays";
import { FREE_ROUTINE_LIMIT } from "./routineLimit";

/**
 * Pure: the counter above the list in two parts, so the number can be bold:
 * "3 of 3" + "free routines used" (free), or "3" + "routines" (Pro).
 */
export function routineCounterParts(count: number, isPro: boolean): { strong: string; rest: string } {
  if (isPro) return { strong: String(count), rest: count === 1 ? "routine" : "routines" };
  return { strong: `${count} of ${FREE_ROUTINE_LIMIT}`, rest: "free routines used" };
}

/** Pure: the counter as one line, e.g. "1 of 3 free routines used" (free) or "3 routines" (Pro). */
export function routineCounter(count: number, isPro: boolean): string {
  const { strong, rest } = routineCounterParts(count, isPro);
  return `${strong} ${rest}`;
}

/** Pure: the spoken label of a Routines list row: "Push, Monday and Thursday, 5 exercises", "{name}, workout in progress, {days}" when a workout is in progress, or ", locked, needs Pro" appended when locked. */
export function routineRowLabel(name: string, days: number, exerciseCount: number, locked: boolean, inProgress = false): string {
  if (inProgress && !locked) return `${name}, workout in progress, ${daysSpoken(days)}`;
  const label = `${name}, ${daysSpoken(days)}, ${routineTileExercises(exerciseCount)}`;
  return locked ? `${label}, locked, needs Pro` : label;
}

/** Pure: a tile's day line, e.g. "Mon, Thu", or "No days". */
export function routineTileDays(days: number): string {
  return daysLabel(days).split(" · ").join(", ");
}

/** Pure: the Routine screen's spoken day line, e.g. "Trains on Monday and Thursday", or "No training days". */
export function routineTrainsLine(days: number): string {
  return days === 0 ? "No training days" : `Trains on ${daysSpoken(days)}`;
}

/** Pure: the grey info line, e.g. "5 exercises · Last done Thu, 12 Nov"; "Last done" is left out when the routine was never done. */
export function routineInfoLine(exerciseCount: number, lastDone: string | null): string {
  const count = routineTileExercises(exerciseCount);
  return lastDone ? `${count} · Last done ${lastDone}` : count;
}

/** Pure: a tile's footer,e.g. "5 exercises", "1 exercise" or "No exercises yet". */
export function routineTileExercises(exerciseCount: number): string {
  if (exerciseCount === 0) return "No exercises yet";
  return `${exerciseCount} ${exerciseCount === 1 ? "exercise" : "exercises"}`;
}

export type RoutineRowVariant = "normal" | "inProgress" | "locked";

export interface RoutineRowText {
  name: string;
  /** "In progress" beside the accent dot, or null. */
  status: string | null;
  /** The muted line: "Mon, Thu · 5 exercises", or just the days after "In progress". */
  detail: string;
  variant: RoutineRowVariant;
  accessibilityLabel: string;
}

/**
 * Pure: everything a Routines list row says. A Locked routine wins over in progress (it is shown grey,
 * with a lock and Pro tag); an in-progress row swaps the exercise count for the "In progress" status.
 */
export function routineRowText(
  routine: { name: string; days: number; exerciseCount: number },
  state: { locked: boolean; inProgress: boolean },
): RoutineRowText {
  const days = routineTileDays(routine.days);
  const variant: RoutineRowVariant = state.locked ? "locked" : state.inProgress ? "inProgress" : "normal";
  return {
    name: routine.name,
    status: variant === "inProgress" ? "In progress" : null,
    detail: variant === "inProgress" ? days : `${days} · ${routineTileExercises(routine.exerciseCount)}`,
    variant,
    accessibilityLabel: routineRowLabel(routine.name, routine.days, routine.exerciseCount, state.locked, variant === "inProgress"),
  };
}
