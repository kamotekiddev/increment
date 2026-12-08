import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { exercises, routineExercises, routines, sets, workoutExercises, workouts } from "@/db/schema";
import { dateLabel, shortDateLabel } from "@/history/historyQueries";
import { emptyRecordRows, recordRows, thousands, type RecordRow } from "@/records/recordRowText";
import { exerciseRecords, isCountedSet, workoutRecordTags, type RecordName } from "@/records/recordsQueries";
import { convert, formatNumber, loggedWeightText, loggedWeightWithUnit, weightKg, type Unit } from "@/units";
import { repsText } from "@/workout/repsText";

import type { ChooseExercise } from "./chooseSearch";

/** One exercise in the Progress picker. */
export interface PickerExercise {
  exerciseId: number;
  /** The full library name, the same on the picker and the Records card. */
  name: string;
  equipment: string;
  /** `Thu, 12 Nov`, or null while no finished workout has a done Working set of it ("Not done yet"). */
  lastDoneLabel: string | null;
}

/**
 * The exercises Progress can show: every exercise with a finished workout, most recently done first (the later
 * exercise of one workout first), then the exercises in a routine that were never done, in routine order. One entry
 * per library exercise, so a weighted twin is its own entry. Only counted sets (`isCountedSet`) of finished workouts
 * make an exercise "done", the same rule the hero's top set and the Records use.
 */
export function pickerExercises(): PickerExercise[] {
  const doneRows = db
    .select({
      exerciseId: exercises.id,
      name: exercises.name,
      equipment: exercises.equipment,
      loadType: exercises.loadType,
      weight: sets.weight,
      reps: sets.reps,
      date: workouts.date,
      startedAt: workouts.startedAt,
      workoutId: workouts.id,
      position: workoutExercises.position,
    })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .where(and(eq(sets.done, true), eq(sets.isWarmup, false), eq(workouts.inProgress, false)))
    .all();

  const latest = new Map<number, (typeof doneRows)[number]>();
  for (const row of doneRows) {
    if (!isCountedSet(row, row.loadType)) continue;
    const best = latest.get(row.exerciseId);
    if (!best || isLater(row, best)) latest.set(row.exerciseId, row);
  }
  const done = [...latest.values()]
    .sort((a, b) => (isLater(a, b) ? -1 : 1))
    .map((row) => ({ exerciseId: row.exerciseId, name: row.name, equipment: row.equipment, lastDoneLabel: dateLabel(row.date) }));

  const routineRows = db
    .select({ exerciseId: exercises.id, name: exercises.name, equipment: exercises.equipment })
    .from(routineExercises)
    .innerJoin(routines, eq(routines.id, routineExercises.routineId))
    .innerJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .orderBy(asc(routines.position), asc(routines.id), asc(routineExercises.position))
    .all();
  const seen = new Set(done.map((e) => e.exerciseId));
  const notDone: PickerExercise[] = [];
  for (const row of routineRows) {
    if (seen.has(row.exerciseId)) continue;
    seen.add(row.exerciseId);
    notDone.push({ ...row, lastDoneLabel: null });
  }
  return [...done, ...notDone];
}

/** "60 kg × 8" (`≈` when logged in the other unit), or "10 reps" for a bodyweight exercise. */
function sheetTopSet(top: TopSet, loadType: LoadType, unit: Unit): string {
  if (loadType === "bodyweight") return repsText(top.reps);
  return `${loggedWeightWithUnit({ value: top.weight, unit: top.unit }, unit)} × ${top.reps}`;
}

/**
 * The Choose exercise sheet's list: the exercises with a finished workout, most recent first, each with its last top
 * set (in the lifter's unit) and date; then every other Library exercise by name ("Not trained yet").
 */
export function chooseExercises(unit: Unit): ChooseExercise[] {
  const trained = pickerExercises().filter((e) => e.lastDoneLabel !== null);
  const library = db.select({ id: exercises.id, name: exercises.name, loadType: exercises.loadType }).from(exercises).all();
  const byId = new Map(library.map((e) => [e.id, e]));
  const recent: ChooseExercise[] = trained.map((e) => {
    const loadType = byId.get(e.exerciseId)?.loadType ?? "weighted";
    const tops = topSets(e.exerciseId, loadType);
    const last = tops[tops.length - 1];
    return { exerciseId: e.exerciseId, name: e.name, trained: { topSet: last ? sheetTopSet(last, loadType, unit) : "", date: e.lastDoneLabel as string } };
  });
  const seen = new Set(recent.map((e) => e.exerciseId));
  const rest = library
    .filter((e) => !seen.has(e.id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((e) => ({ exerciseId: e.id, name: e.name, trained: null }));
  return [...recent, ...rest];
}

function isLater(
  a: { startedAt: number; workoutId: number; position: number },
  b: { startedAt: number; workoutId: number; position: number },
): boolean {
  if (a.startedAt !== b.startedAt) return a.startedAt > b.startedAt;
  if (a.workoutId !== b.workoutId) return a.workoutId > b.workoutId;
  return a.position > b.position;
}

/** The exercise Progress opens on: the most recently done, else the first routine exercise, else null. */
export function defaultExerciseId(): number | null {
  return pickerExercises()[0]?.exerciseId ?? null;
}

/** Two weights within a gram are the same, so float noise from a conversion is never a change. */
const TOLERANCE_KG = 1e-3;

type LoadType = "weighted" | "bodyweight";

interface TopSet {
  workoutId: number;
  date: string;
  weight: number;
  unit: Unit;
  reps: number;
  kg: number;
}

/** The top set of each finished workout with a counted set of the exercise, earliest first (History's order). */
function topSets(exerciseId: number, loadType: LoadType): TopSet[] {
  const rows = db
    .select({ workoutId: workouts.id, date: workouts.date, weight: sets.weight, unit: sets.weightUnit, reps: sets.reps })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .where(and(eq(sets.exerciseId, exerciseId), eq(sets.done, true), eq(sets.isWarmup, false), eq(workouts.inProgress, false)))
    .orderBy(asc(workouts.startedAt), asc(workouts.id), asc(workoutExercises.position), asc(sets.idx), asc(sets.id))
    .all();

  const tops = new Map<number, TopSet>();
  for (const row of rows) {
    if (!isCountedSet(row, loadType)) continue;
    const set: TopSet = { ...row, kg: weightKg({ value: row.weight, unit: row.unit }) };
    const top = tops.get(row.workoutId);
    if (!top || beats(set, top, loadType)) tops.set(row.workoutId, set);
  }
  return [...tops.values()];
}

function beats(a: TopSet, b: TopSet, loadType: LoadType): boolean {
  if (loadType === "weighted") {
    if (a.kg > b.kg + TOLERANCE_KG) return true;
    if (b.kg > a.kg + TOLERANCE_KG) return false;
  }
  return a.reps > b.reps;
}

/** The big top set: `62.5 × 8` with `kg` apart (`10 reps` with no unit); `≈` when logged in the other unit. */
export interface HeroTopSet {
  text: string;
  unit: Unit | null;
}

/** The hero card: the last finished workout's top set and how it compares with the workout before. */
export interface Hero {
  /** `Thu, 12 Nov` */
  dateLabel: string;
  topSet: HeroTopSet;
  /** `↑ 2.5 kg since 29 Oct`, `↓ 2.5 kg since 29 Oct`, `Same as 29 Oct`, or `First workout`. */
  change: string;
  /** Which way the top set went since the workout before; "up" gives the accent colour. */
  direction: "up" | "down" | "same" | "first";
  /** The last workout set at least one Record (" · New record" after the change line). */
  newRecord: boolean;
}

/** What Progress shows for one exercise in the lifter's unit. */
export interface ExerciseProgress {
  exerciseId: number;
  /** The full library name. */
  name: string;
  equipment: string;
  loadType: LoadType;
  /** Null while the exercise has no finished workout with a counted set. */
  hero: Hero | null;
  /** The Records card rows, in display order; with no finished workout every value is null ("– – –"). */
  records: RecordRow[];
}

/** The Records the workout set for this exercise, from the records module's tags (never from dates). */
function newRecordNames(workoutId: number, exerciseId: number): RecordName[] {
  const tags = workoutRecordTags(workoutId);
  const ids = db
    .select({ id: workoutExercises.id })
    .from(workoutExercises)
    .where(and(eq(workoutExercises.workoutId, workoutId), eq(workoutExercises.exerciseId, exerciseId)))
    .all();
  return ids.flatMap(({ id }) => tags[id] ?? []);
}

function topSetText(top: TopSet, loadType: LoadType, unit: Unit): HeroTopSet {
  if (loadType === "bodyweight") return { text: repsText(top.reps), unit: null };
  return { text: `${loggedWeightText({ value: top.weight, unit: top.unit }, unit)} × ${top.reps}`, unit };
}

/** The comparison with the workout before: `↑ 2.5 kg since 29 Oct`, `Same as 29 Oct`, `↑ 2 reps since 29 Oct`. */
function changeText(last: TopSet, prev: TopSet, loadType: LoadType, unit: Unit): { text: string; direction: "up" | "down" | "same" } {
  const since = shortDateLabel(prev.date);
  const kgDiff = last.kg - prev.kg;
  if (loadType === "weighted" && Math.abs(kgDiff) > TOLERANCE_KG) {
    // Exact when both sets were logged in the lifter's unit, else one decimal with "≈" (as History shows a set).
    const exact = last.unit === unit && prev.unit === unit;
    const shown = exact
      ? formatNumber(Math.abs(last.weight - prev.weight))
      : `≈${formatNumber(Math.abs(convert(kgDiff, "kg", unit)), 1)}`;
    return { text: `${kgDiff > 0 ? "↑" : "↓"} ${shown} ${unit} since ${since}`, direction: kgDiff > 0 ? "up" : "down" };
  }
  const repDiff = last.reps - prev.reps;
  if (repDiff === 0) return { text: `Same as ${since}`, direction: "same" };
  return { text: `${repDiff > 0 ? "↑" : "↓"} ${repsText(Math.abs(repDiff))} since ${since}`, direction: repDiff > 0 ? "up" : "down" };
}

/** Hero of one exercise in `unit`; null for an unknown exercise id. */
export function exerciseProgress(exerciseId: number, unit: Unit): ExerciseProgress | null {
  const exercise = db
    .select({ name: exercises.name, equipment: exercises.equipment, loadType: exercises.loadType })
    .from(exercises)
    .where(eq(exercises.id, exerciseId))
    .get();
  if (!exercise) return null;
  const { loadType } = exercise;

  const tops = topSets(exerciseId, loadType);
  const last = tops[tops.length - 1];
  let hero: Hero | null = null;
  let records = emptyRecordRows(loadType);
  if (last) {
    const prev = tops[tops.length - 2];
    const newNames = newRecordNames(last.workoutId, exerciseId);
    const current = exerciseRecords(exerciseId, unit);
    if (current) records = recordRows(current, unit, newNames);
    hero = {
      dateLabel: dateLabel(last.date),
      topSet: topSetText(last, loadType, unit),
      ...(prev ? (({ text, direction }) => ({ change: text, direction }))(changeText(last, prev, loadType, unit)) : { change: "First workout", direction: "first" as const }),
      newRecord: newNames.length > 0,
    };
  }
  return { exerciseId, ...exercise, hero, records };
}

export { thousands, type RecordRow };
