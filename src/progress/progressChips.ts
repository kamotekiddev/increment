import type { PickerExercise } from "./progressQueries";

/** The chip row shows at most this many exercises (the selected one may be added as a sixth). */
export const MAX_CHIPS = 5;

export interface ProgressChip {
  exerciseId: number;
  name: string;
  selected: boolean;
}

/**
 * The Progress chips from the picker's list (done exercises most recently first, then never-done routine ones): the 5 most
 * recently trained, or with no workouts yet the first 5 from the routines. The selected exercise is always in the row,
 * appended when it falls outside the 5.
 */
export function progressChips(list: readonly PickerExercise[], selectedId: number | null): ProgressChip[] {
  const trained = list.filter((e) => e.lastDoneLabel !== null);
  const shown = (trained.length > 0 ? trained : list).slice(0, MAX_CHIPS);
  if (selectedId !== null && !shown.some((e) => e.exerciseId === selectedId)) {
    const selected = list.find((e) => e.exerciseId === selectedId);
    if (selected) shown.push(selected);
  }
  return shown.map((e) => ({ exerciseId: e.exerciseId, name: e.name, selected: e.exerciseId === selectedId }));
}

/** The "Workout history" row's value: the last workout's date, or "No workouts yet". */
export function historyRowText(lastDate: string | null): string {
  return lastDate === null ? "No workouts yet" : `Last workout ${lastDate}`;
}

/** The change line without its text arrow, so the screen can draw the arrow: `↑ 2.5 kg since 29 Oct` becomes an up arrow and `2.5 kg since 29 Oct`. */
export function splitChange(change: string): { arrow: "up" | "down" | null; text: string } {
  if (change.startsWith("↑ ")) return { arrow: "up", text: change.slice(2) };
  if (change.startsWith("↓ ")) return { arrow: "down", text: change.slice(2) };
  return { arrow: null, text: change };
}
