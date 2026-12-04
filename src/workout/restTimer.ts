import { weightIn, type Unit } from "../units";
import { repsText } from "./repsText";
import type { SetRow } from "./types";

/** One set in the workout: which exercise (position in the screen's list) and which row. */
export interface SetRef {
  exerciseIndex: number;
  setIndex: number;
}

/** What the rules need to know about one exercise of the Workout. */
export interface RestExercise {
  name: string;
  /** The Routine exercise's Rest length in seconds, from the Workout's snapshot. */
  restSeconds: number;
  bodyweight: boolean;
  /** The rows as the screen shows them in the current unit (`followUnit`). */
  rows: SetRow[];
}

/** The one running rest. An end time, not a counter, so it stays right while the app sleeps. */
export interface RestTimer {
  /** Clock value (ms) when the rest ends. */
  endsAt: number;
  /** The rest's length in ms, for the ring. Grows if +15s takes it past its start. */
  totalMs: number;
  /** The set whose check started this rest. The exercise it belongs to is `set.exerciseIndex`. */
  set: SetRef;
}

/** What a set toggle does to the timer. */
export type RestAction =
  | { kind: "start"; timer: RestTimer }
  | { kind: "replace"; timer: RestTimer }
  | { kind: "cancel" }
  | { kind: "keep" }
  | { kind: "none" };

const hasOpen = (e: RestExercise) => e.rows.some((r) => !r.done);

/** True when no exercise has an open set: the Workout has nothing left to do. */
export function workoutComplete(exercises: RestExercise[]): boolean {
  return !exercises.some(hasOpen);
}

/** What marking a set done or not done does to the timer. `exercises` already has the toggle applied. */
export function onSetToggled(input: {
  exercises: RestExercise[];
  set: SetRef;
  done: boolean;
  timer: RestTimer | null;
  now: number;
}): RestAction {
  const { exercises, set, done, timer, now } = input;
  if (!done) {
    const same = timer && timer.set.exerciseIndex === set.exerciseIndex && timer.set.setIndex === set.setIndex;
    return same ? { kind: "cancel" } : { kind: "keep" };
  }
  // Nothing left to rest for: no timer, and a running one is pointless.
  if (!exercises.some(hasOpen)) return timer ? { kind: "cancel" } : { kind: "none" };
  const totalMs = (exercises[set.exerciseIndex]?.restSeconds ?? 0) * 1000;
  // A Rest length of 0 means no rest: nothing starts, and a running rest from another exercise is dropped.
  if (totalMs <= 0) return timer ? { kind: "cancel" } : { kind: "none" };
  return { kind: timer ? "replace" : "start", timer: { endsAt: now + totalMs, totalMs, set } };
}

/** The next exercise with an open set after `from`, wrapping past the end. Never `from` itself. */
function nextOpenExercise(exercises: RestExercise[], from: number): number | null {
  for (let step = 1; step < exercises.length; step++) {
    const i = (from + step) % exercises.length;
    if (hasOpen(exercises[i])) return i;
  }
  return null;
}

function loadText(e: RestExercise, row: SetRow, unit: Unit): string | null {
  if (e.bodyweight || row.weight === null || row.weight === 0) return null;
  return `${weightIn({ value: row.weight, unit: row.unit }, unit)} ${unit}`;
}

/** What comes after a rest: the next open set of this exercise, else the first open set of the next open exercise. Null when nothing is open. */
type UpNext =
  | { kind: "set"; exercise: RestExercise; row: SetRow; setIndex: number }
  | { kind: "exercise"; exercise: RestExercise; row: SetRow; exerciseIndex: number };

function upNext(exercises: RestExercise[], exerciseIndex: number): UpNext | null {
  const current = exercises[exerciseIndex];
  if (current) {
    const setIndex = current.rows.findIndex((r) => !r.done);
    if (setIndex >= 0) return { kind: "set", exercise: current, row: current.rows[setIndex], setIndex };
  }
  const n = nextOpenExercise(exercises, exerciseIndex);
  if (n === null) return null;
  const next = exercises[n];
  const row = next.rows.find((r) => !r.done);
  return row ? { kind: "exercise", exercise: next, row, exerciseIndex: n } : null;
}

/** The "Next up" line after a rest in exercise `exerciseIndex`. Null when nothing is open. */
export function nextUp(exercises: RestExercise[], exerciseIndex: number, unit: Unit): string | null {
  const up = upNext(exercises, exerciseIndex);
  if (!up) return null;
  const load = loadText(up.exercise, up.row, unit);
  if (up.kind === "set") return `Set ${up.setIndex + 1} · ${load ? `${load} × ${up.row.reps}` : repsText(up.row.reps)}`;
  return load ? `${up.exercise.name} · ${load}` : up.exercise.name;
}

/** The full-screen rest's "Up next" card: a small line, the exercise name and its load. Same choice as `nextUp`. */
export interface NextUpCard {
  /** "Up next · Set 3" while the exercise has open sets, otherwise "Up next · Exercise 2 of 5". */
  kicker: string;
  name: string;
  /** "62.5 kg × 8" for the next set, "42.5 kg" for the next exercise, or the reps of a bodyweight one. */
  value: string;
}

export function nextUpCard(exercises: RestExercise[], exerciseIndex: number, unit: Unit): NextUpCard | null {
  const up = upNext(exercises, exerciseIndex);
  if (!up) return null;
  const load = loadText(up.exercise, up.row, unit);
  if (up.kind === "set") {
    return { kicker: `Up next · Set ${up.setIndex + 1}`, name: up.exercise.name, value: load ? `${load} × ${up.row.reps}` : repsText(up.row.reps) };
  }
  return { kicker: `Up next · Exercise ${up.exerciseIndex + 1} of ${exercises.length}`, name: up.exercise.name, value: load ?? repsText(up.row.reps) };
}

/** What happens when a rest ends: the timer is cleared, then optionally buzz and move the screen. */
export interface Expiry {
  buzz: boolean;
  /** Exercise index to move the screen to, or null to stay. */
  advanceTo: number | null;
}

/** Resolves a rest that reached zero (countdown, −15s to zero, or found ended on return to the app). */
export function resolveExpiry(input: {
  exercises: RestExercise[];
  timer: RestTimer;
  /** The exercise the lifter is looking at now. */
  viewingIndex: number;
  /** The rest ended while the app was in the background: no buzz. */
  endedWhileAway: boolean;
}): Expiry {
  const { exercises, timer, viewingIndex, endedWhileAway } = input;
  const own = timer.set.exerciseIndex;
  const exercise = exercises[own];
  const finished = !!exercise && !hasOpen(exercise);
  const advanceTo = finished && viewingIndex === own ? nextOpenExercise(exercises, own) : null;
  return { buzz: !endedWhileAway, advanceTo };
}

/** Adds or removes seconds on the running rest only (never the stored Rest length). Floors at zero. */
export function adjustRest(timer: RestTimer, deltaSeconds: number, now: number): { timer: RestTimer; ended: boolean } {
  const remaining = Math.max(0, timer.endsAt - now + deltaSeconds * 1000);
  return {
    timer: { ...timer, endsAt: now + remaining, totalMs: Math.max(timer.totalMs, remaining) },
    ended: remaining === 0,
  };
}

/** Time left and ring fraction (1 full, 0 empty) at a clock value. `text` is m:ss, rounding partial seconds up. */
export function restRemaining(
  timer: RestTimer,
  now: number,
): { remainingMs: number; fraction: number; text: string; ended: boolean } {
  const remainingMs = Math.max(0, timer.endsAt - now);
  const fraction = timer.totalMs > 0 ? Math.min(1, remainingMs / timer.totalMs) : 0;
  const total = Math.ceil(remainingMs / 1000);
  const text = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  return { remainingMs, fraction, text, ended: remainingMs === 0 };
}

/**
 * Milliseconds to wait before the countdown text changes again, so a clock can wake exactly then
 * instead of ticking at a random phase. A few ms are added to land just past the boundary. Null when the rest is over.
 */
export function msUntilTextChanges(remainingMs: number): number | null {
  if (remainingMs <= 0) return null;
  const shown = Math.ceil(remainingMs / 1000);
  return remainingMs - (shown - 1) * 1000 + 5;
}
