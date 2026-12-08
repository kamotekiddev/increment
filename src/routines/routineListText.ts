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

/** Pure: the spoken label of a Routines list row: "Push, Monday and Thursday, 5 exercises", plus ", locked, Pro" when locked or ", workout in progress". */
export function routineRowLabel(name: string, days: number, exerciseCount: number, locked: boolean, inProgress = false): string {
  const label = `${name}, ${daysSpoken(days)}, ${routineTileExercises(exerciseCount)}`;
  const state = locked ? ", locked, Pro" : inProgress ? ", workout in progress" : "";
  return label + state;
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
