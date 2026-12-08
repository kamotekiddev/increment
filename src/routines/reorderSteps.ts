import { canMoveExercise } from "./canMoveExercise";

/** Pure: the index a row lands on when moved one place in `direction`; the same index when it can't move. */
export function stepIndex(length: number, index: number, direction: "up" | "down"): number {
  if (!canMoveExercise(length, index, direction)) return index;
  return direction === "up" ? index - 1 : index + 1;
}

/** Pure: the spoken label of a row's drag handle ("Move Bench press, position 2 of 4"). `index` is zero-based. */
export function moveHandleLabel(name: string, index: number, count: number): string {
  return `Move ${name}, position ${index + 1} of ${count}`;
}
