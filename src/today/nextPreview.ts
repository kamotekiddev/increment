import type { LoadType, Target } from "../engine";
import { formatWithUnit, type Unit } from "../units";
import { repsText } from "../workout/repsText";

/** One exercise of the Next Routine, with the Target the engine would give at Start. */
export interface PreviewExercise {
  name: string;
  equipment: string;
  loadType: LoadType;
  target: Target | null;
}

export interface PreviewRow {
  name: string;
  equipment: string;
  /** "65 kg", or "10 reps" for bodyweight; empty when there is no Target yet. */
  targetText: string;
}

export interface NextPreview {
  /** Every exercise of the Routine, in order. */
  rows: PreviewRow[];
}

/** The Target as the card writes it: weight and unit only, or the reps for a bodyweight exercise. */
export function previewTargetText(loadType: LoadType, target: Target | null, unit: Unit): string {
  if (!target) return "";
  if (target.weightKg === 0 || loadType === "bodyweight") return repsText(target.reps);
  return formatWithUnit(target.weightKg, unit);
}

/** Pure: every exercise of the Routine as a list row, in order. */
export function toNextPreview(items: PreviewExercise[], unit: Unit): NextPreview {
  return {
    rows: items.map((e) => ({ name: e.name, equipment: e.equipment, targetText: previewTargetText(e.loadType, e.target, unit) })),
  };
}

/** A row's Target split for display: "62.5 kg" is the value "62.5" and the unit " kg"; "9 reps" is "9" and " reps". No Target is two empty strings. */
export function splitTarget(text: string): { value: string; unit: string } {
  const space = text.indexOf(" ");
  if (space < 0) return { value: text, unit: "" };
  return { value: text.slice(0, space), unit: text.slice(space) };
}
