import type { LoadType, OverloadRule } from "@/engine";
import type { Jumps } from "@/units";

import { toggleDay } from "./routineDays";
import type { ExerciseSetup } from "./routineSetup";

/** One exercise of a routine being edited. `key` is stable across edits; `savedId` is its routine_exercises row, or null while new. */
export interface DraftExercise extends ExerciseSetup, Jumps {
  key: string;
  savedId: number | null;
  exerciseId: number;
  name: string;
  muscles: string[];
  equipment: string;
  loadType: LoadType;
  rule: OverloadRule;
}

/** A routine as the lifter is changing it. Nothing here is saved until Save (or Create routine). `routineId` is null for a new routine. */
export interface RoutineDraft {
  routineId: number | null;
  name: string;
  days: number;
  exercises: DraftExercise[];
}

export function emptyDraft(): RoutineDraft {
  return { routineId: null, name: "", days: 0, exercises: [] };
}

/** A row loaded from the database, as `loadRoutineExercises` returns it. */
export interface SavedExercise extends ExerciseSetup, Jumps {
  id: number;
  exerciseId: number;
  name: string;
  muscles: string[];
  equipment: string;
  loadType: LoadType;
  rule: OverloadRule;
}

export function draftFromSaved(routine: { id: number; name: string; days: number }, rows: readonly SavedExercise[]): RoutineDraft {
  return {
    routineId: routine.id,
    name: routine.name,
    days: routine.days,
    exercises: rows.map(({ id, ...row }) => ({ ...row, key: `s${id}`, savedId: id })),
  };
}

export function renameDraft(draft: RoutineDraft, name: string): RoutineDraft {
  return { ...draft, name };
}

export function toggleDraftDay(draft: RoutineDraft, index: number): RoutineDraft {
  return { ...draft, days: toggleDay(draft.days, index) };
}

export function hasExercise(draft: RoutineDraft, exerciseId: number): boolean {
  return draft.exercises.some((e) => e.exerciseId === exerciseId);
}

export interface PickedExercise {
  exerciseId: number;
  name: string;
  muscles: string[];
  equipment: string;
  loadType: LoadType;
}

let newKeyCounter = 0;

/** Adds an exercise at the end. An exercise already in the draft is not added twice (one row per exercise per routine). */
export function addToDraft(
  draft: RoutineDraft,
  picked: PickedExercise,
  setup: ExerciseSetup,
  jumps: Partial<Jumps>,
  rule: OverloadRule,
): RoutineDraft {
  if (hasExercise(draft, picked.exerciseId)) return draft;
  const row: DraftExercise = { ...picked, ...setup, stepKg: jumps.stepKg ?? null, stepLb: jumps.stepLb ?? null, rule, key: `n${++newKeyCounter}`, savedId: null };
  return { ...draft, exercises: [...draft.exercises, row] };
}

export function removeFromDraft(draft: RoutineDraft, key: string): RoutineDraft {
  return { ...draft, exercises: draft.exercises.filter((e) => e.key !== key) };
}

export function removeExerciseFromDraft(draft: RoutineDraft, exerciseId: number): RoutineDraft {
  return { ...draft, exercises: draft.exercises.filter((e) => e.exerciseId !== exerciseId) };
}

/** Saves a setup, a Jump (only the unit's column that changed) and a rule (none: the rule stays) on one row. */
export function updateInDraft(
  draft: RoutineDraft,
  key: string,
  setup: ExerciseSetup,
  jumps: Partial<Jumps> = {},
  rule?: OverloadRule,
): RoutineDraft {
  return {
    ...draft,
    exercises: draft.exercises.map((e) => (e.key === key ? { ...e, ...setup, ...jumps, ...(rule ? { rule } : {}) } : e)),
  };
}

/** Puts the exercises in the order of `keys`; keys not in the draft are ignored and rows missing from `keys` keep their place at the end. */
export function reorderDraft(draft: RoutineDraft, keys: readonly string[]): RoutineDraft {
  const byKey = new Map(draft.exercises.map((e) => [e.key, e]));
  const ordered = keys.flatMap((k) => byKey.get(k) ?? []);
  const rest = draft.exercises.filter((e) => !keys.includes(e.key));
  return { ...draft, exercises: [...ordered, ...rest] };
}

/** Moves the item at `from` to `to`. Pure; out-of-range indexes change nothing. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return [...items];
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
