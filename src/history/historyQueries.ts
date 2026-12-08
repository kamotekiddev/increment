import { and, asc, countDistinct, desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { exercises, routines, sets, workoutExercises, workouts } from "@/db/schema";
import { recordCountsByWorkout, workoutRecordTags } from "@/records/recordsQueries";
import { exerciseCountText } from "@/today/todayText";
import { kgIn, loggedWeightText, loggedWeightWithUnit, weightKg, type Unit } from "@/units";
import { durationMinutes } from "@/workout/durationMinutes";
import { repsText } from "@/workout/repsText";
import { routineLabel } from "@/workout/routineLabel";

import { dateLabel, monthTitle, shortDateLabel } from "./dateText";
import { historyRowText, monthHeader, pastDetailText, setDescription, setVerdict, type SetVerdict } from "./historyText";

/** The date label of the last finished Workout (`Thu, 12 Nov`), or null before the first. One row read, no history. */
export function lastWorkoutDate(): string | null {
  const row = db
    .select({ date: workouts.date })
    .from(workouts)
    .where(eq(workouts.inProgress, false))
    .orderBy(desc(workouts.startedAt), desc(workouts.id))
    .limit(1)
    .get();
  return row ? dateLabel(row.date) : null;
}

/** One month of History: its title (`November 2026`) and its rows, newest first. */
export interface HistorySection {
  title: string;
  /** `November 2026 · 5 workouts` */
  header: string;
  data: HistoryRow[];
}

/** One finished Workout on History, as display text. */
export interface HistoryRow {
  workoutId: number;
  /** `Thu, 12 Nov` */
  dateLabel: string;
  /** The Routine's current name, or `Workout`. */
  routineLabel: string;
  /** `5 exercises · 48 min` */
  detail: string;
  /** The date tile: `Thu` above `12`. */
  weekday: string;
  day: string;
  /** `3 records`, or null when the workout set none. */
  recordTag: string | null;
  /** The whole row spoken as one phrase. */
  label: string;
}

export { dateLabel, shortDateLabel };

/** `48 min`, `1 h`, `1 h 12 min`: the Workout summary's minutes. A finished Workout always has a finish time. */
function durationText({ startedAt, finishedAt }: { startedAt: number; finishedAt: number | null }): string {
  const minutes = durationMinutes(startedAt, finishedAt ?? startedAt);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** Every finished Workout across all Routines, newest first, under month sections, as finished display text. */
export function workoutHistory(): HistorySection[] {
  const rows = db
    .select({
      id: workouts.id,
      date: workouts.date,
      startedAt: workouts.startedAt,
      finishedAt: workouts.finishedAt,
      routineName: routines.name,
      // Only Workout exercises with a done Working set count; a warm-up-only exercise was not trained.
      exercises: countDistinct(sets.workoutExerciseId),
    })
    .from(workouts)
    .leftJoin(routines, eq(routines.id, workouts.routineId))
    .leftJoin(workoutExercises, eq(workoutExercises.workoutId, workouts.id))
    .leftJoin(sets, and(eq(sets.workoutExerciseId, workoutExercises.id), eq(sets.done, true), eq(sets.isWarmup, false)))
    .where(eq(workouts.inProgress, false))
    .groupBy(workouts.id)
    .orderBy(desc(workouts.startedAt), desc(workouts.id))
    .all();

  const recordCounts = recordCountsByWorkout();
  // Keyed by title, so a month shows once even if a row's date and start time disagree on the order.
  const sections = new Map<string, HistorySection>();
  for (const row of rows) {
    const title = monthTitle(row.date);
    let section = sections.get(title);
    if (!section) {
      section = { title, header: "", data: [] };
      sections.set(title, section);
    }
    const routine = routineLabel(row.routineName);
    const detail = `${exerciseCountText(row.exercises)} · ${durationText(row)}`;
    const records = recordCounts.get(row.id) ?? 0;
    const text = historyRowText({ date: row.date, routineLabel: routine, detail, records });
    section.data.push({ workoutId: row.id, dateLabel: dateLabel(row.date), routineLabel: routine, detail, ...text });
  }
  const result = [...sections.values()];
  for (const section of result) section.header = monthHeader(section.title, section.data.length);
  return result;
}

/** One finished Workout on Past workout, as display text. */
export interface PastWorkout {
  /** The Routine's current name, or `Workout`. */
  routineLabel: string;
  /** `Thu, 12 Nov · 48 min · 5 exercises` */
  detail: string;
  /** One per Workout exercise with a done Working set, in the Workout's order. */
  cards: PastExerciseCard[];
}

/** One exercise of a Past workout, as display text. */
export interface PastExerciseCard {
  workoutExerciseId: number;
  name: string;
  /** `Target 62.5 × 8`, `Target 10 reps`, or null when the Workout had no Target for it. */
  target: string | null;
  /** One per done Working set, in set order: `62.5 × 8`, or `≈20.4 × 10` for a set logged in the other Unit. */
  chips: string[];
  /** The same sets with their spoken description (`Set 3, 62.5 × 7, below target`) and verdict against the Target. */
  sets: PastSetChip[];
  /** True when this exercise set a Record in this Workout. */
  newRecord: boolean;
}

export interface PastSetChip {
  text: string;
  description: string;
  verdict: SetVerdict | null;
}

/**
 * The stored Target as text, by Load type, shown like its sets: exactly in the Unit it was set in, else converted to one
 * decimal with "≈". Never snapped to the Jump grid. A Target saved before its Unit was stored counts as kg.
 */
function targetText(
  loadType: "weighted" | "bodyweight",
  weightKg: number | null,
  reps: number | null,
  setIn: Unit | null,
  unit: Unit,
): string | null {
  if (reps === null) return null;
  if (loadType === "bodyweight") return `Target ${repsText(reps)}`;
  if (weightKg === null) return null;
  const from = setIn ?? "kg";
  return `Target ${loggedWeightWithUnit({ value: kgIn(weightKg, from), unit: from }, unit)} × ${reps}`;
}

/** One finished Workout as display text: its header and exercise cards. */
export function pastWorkout(id: number, unit: Unit): PastWorkout | null {
  const workout = db
    .select({ date: workouts.date, startedAt: workouts.startedAt, finishedAt: workouts.finishedAt, routineName: routines.name })
    .from(workouts)
    .leftJoin(routines, eq(routines.id, workouts.routineId))
    .where(and(eq(workouts.id, id), eq(workouts.inProgress, false)))
    .get();
  if (!workout) return null;

  const rows = db
    .select({
      workoutExerciseId: workoutExercises.id,
      name: exercises.name,
      loadType: exercises.loadType,
      targetWeightKg: workoutExercises.targetWeightKg,
      targetReps: workoutExercises.targetReps,
      targetUnit: workoutExercises.targetUnit,
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .where(eq(workoutExercises.workoutId, id))
    .orderBy(asc(workoutExercises.position), asc(workoutExercises.id))
    .all();

  // Working sets only: done and not a warm-up, in set order.
  const workingSets = db
    .select({ workoutExerciseId: sets.workoutExerciseId, weight: sets.weight, weightUnit: sets.weightUnit, reps: sets.reps })
    .from(sets)
    .innerJoin(workoutExercises, eq(workoutExercises.id, sets.workoutExerciseId))
    .where(and(eq(workoutExercises.workoutId, id), eq(sets.done, true), eq(sets.isWarmup, false)))
    .orderBy(asc(sets.idx), asc(sets.id))
    .all();
  const rowOf = new Map(rows.map((r) => [r.workoutExerciseId, r]));
  const chips = new Map<number, PastSetChip[]>();
  for (const set of workingSets) {
    const list = chips.get(set.workoutExerciseId) ?? [];
    // Any weight above 0 shows, so added weight logged on a bodyweight exercise stays visible. A set shows exactly in
    // its own Unit, or converted to one decimal with "≈" in the other; never rounded to a plate weight (ADR 0003).
    const logged = { value: set.weight, unit: set.weightUnit };
    const text = set.weight > 0 ? `${loggedWeightText(logged, unit)} × ${set.reps}` : repsText(set.reps);
    const row = rowOf.get(set.workoutExerciseId);
    const target =
      row && row.targetReps !== null && (row.loadType === "bodyweight" || row.targetWeightKg !== null)
        ? { weightKg: row.targetWeightKg ?? 0, reps: row.targetReps, loadType: row.loadType }
        : null;
    const verdict = setVerdict({ weightKg: weightKg(logged), reps: set.reps }, target);
    list.push({ text, description: setDescription(list.length + 1, text, verdict), verdict });
    chips.set(set.workoutExerciseId, list);
  }

  const tags = workoutRecordTags(id);
  // Only exercises with a done Working set get a card; a warm-up-only exercise was not trained.
  const cards = rows.flatMap((row) => {
    const done = chips.get(row.workoutExerciseId);
    if (!done) return [];
    return [
      {
        workoutExerciseId: row.workoutExerciseId,
        name: row.name,
        target: targetText(row.loadType, row.targetWeightKg, row.targetReps, row.targetUnit, unit),
        chips: done.map((c) => c.text),
        sets: done,
        newRecord: (tags[row.workoutExerciseId]?.length ?? 0) > 0,
      },
    ];
  });

  return {
    routineLabel: routineLabel(workout.routineName),
    detail: pastDetailText(dateLabel(workout.date), durationText(workout), cards.length),
    cards,
  };
}
