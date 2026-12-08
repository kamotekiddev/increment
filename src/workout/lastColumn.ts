import type { LoadType } from "../engine";
import { formatNumber, loadableIn, weightKg, type Unit, type Weight } from "../units";
import type { PastExercise } from "./historyInputs";
import { repsText } from "./repsText";

export interface LastSet {
  /** The weight as saved, in `unit`. */
  weight: number;
  unit: Unit;
  reps: number;
}

/** The heaviest done working set of the last workout, in kg (in memory only), or null when there is none. */
export function lastTopKg(last: PastExercise | null): number | null {
  const done = (last?.sets ?? []).filter((s) => s.done && !s.isWarmup);
  if (done.length === 0) return null;
  return Math.max(...done.map((s) => weightKg({ value: s.weight, unit: s.weightUnit })));
}

/**
 * The read-only Last column: for each of `rowCount` rows, the done set at the same plan position (idx; Finish leaves gaps) in the
 * last finished workout, or null (shown as "–") when there is none, as for an added set.
 */
export function lastColumn(last: PastExercise | null, rowCount: number): (LastSet | null)[] {
  const working = (last?.sets ?? []).filter((s) => !s.isWarmup);
  return Array.from({ length: rowCount }, (_, i) => {
    const set = working.find((s) => s.idx === i);
    return set && set.done ? { weight: set.weight, unit: set.weightUnit, reps: set.reps } : null;
  });
}

/**
 * One cell of the Last column: "60 × 8" in the unit on screen, or "–". A set saved in that unit shows exactly; one
 * saved in the other unit is a weight to load, so it is converted and rounded down to the Jump (`jumpKg`): 100 kg is
 * "220 × 8" with a 5 lb Jump. A bodyweight exercise has no weight, so it shows reps only, even for a set logged
 * with added weight before the split.
 */
export function lastSetText(set: LastSet | null, unit: Unit, loadType: LoadType, jumpKg: number): string {
  if (!set) return "–";
  if (loadType === "bodyweight") return repsText(set.reps);
  const saved: Weight = { value: set.weight, unit: set.unit };
  return `${formatNumber(loadableIn(saved, unit, jumpKg))} × ${set.reps}`;
}
