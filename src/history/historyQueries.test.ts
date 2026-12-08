import { eq } from "drizzle-orm";

import type { Db } from "@/db/client";
import { exercises, routines, sets, workoutExercises, workouts } from "@/db/schema";

import { lastWorkoutDate, pastWorkout, workoutHistory } from "./historyQueries";

// workoutHistory reads the app's `db`; point that at an in-memory database with every migration applied.
jest.mock("@/db/client", () => ({ db: jest.requireActual("../../test-support/testDb").createTestDb() }));
const db: Db = jest.requireMock("@/db/client").db;

beforeEach(() => {
  db.delete(sets).run();
  db.delete(workoutExercises).run();
  db.delete(workouts).run();
  db.delete(routines).run();
  db.delete(exercises).run();
});

const MIN = 60_000;

interface SavedWorkout {
  /** Routine id, or null for a Workout saved with none. */
  routineId: number | null;
  /** Local `YYYY-MM-DD`. */
  date: string;
  /** Epoch ms. */
  startedAt: number;
  /** Minutes from start to finish. */
  minutes?: number;
  /** Workout exercises kept on the Workout. */
  exercises?: number;
  inProgress?: boolean;
}

function routine(name: string): number {
  return db.insert(routines).values({ name }).returning().get().id;
}

function saveWorkout({ routineId, date, startedAt, minutes = 45, exercises: count = 1, inProgress = false }: SavedWorkout): number {
  const workout = db
    .insert(workouts)
    .values({ routineId, date, startedAt, finishedAt: inProgress ? null : startedAt + minutes * MIN, inProgress })
    .returning()
    .get();
  for (let position = 0; position < count; position++) {
    const exercise = db.insert(exercises).values({ name: `Exercise ${workout.id}.${position}`, equipment: "barbell", loadType: "weighted" }).returning().get();
    const we = db.insert(workoutExercises).values({ workoutId: workout.id, exerciseId: exercise.id, position, targetWeightKg: 60, targetReps: 8 }).returning().get();
    for (let idx = 0; idx < 3; idx++) {
      db.insert(sets).values({ workoutExerciseId: we.id, exerciseId: exercise.id, idx, weight: 60, weightUnit: "kg", reps: 8, done: true }).run();
    }
  }
  return workout.id;
}

/** Epoch ms of a local time, the way the app stamps startedAt. */
const at = (y: number, m: number, d: number, h = 18) => new Date(y, m - 1, d, h).getTime();

describe("lastWorkoutDate", () => {
  it("is null before a first finished Workout, then the latest finished one's date, ignoring one in progress", () => {
    expect(lastWorkoutDate()).toBeNull();
    const push = routine("Push day A");
    saveWorkout({ routineId: push, date: "2026-11-09", startedAt: at(2026, 11, 9) });
    saveWorkout({ routineId: push, date: "2026-11-12", startedAt: at(2026, 11, 12) });
    saveWorkout({ routineId: push, date: "2026-11-13", startedAt: at(2026, 11, 13), inProgress: true });
    expect(lastWorkoutDate()).toBe("Thu, 12 Nov");
  });
});

describe("workoutHistory", () => {
  it("returns no sections when no Workout is finished", () => {
    expect(workoutHistory()).toEqual([]);
  });

  it("shows a finished Workout under its month with date, Routine, exercise count and duration", () => {
    const id = saveWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12), minutes: 48, exercises: 5 });
    expect(workoutHistory()).toEqual([
      {
        title: "November 2026",
        header: "November 2026 · 1 workout",
        data: [
          {
            workoutId: id,
            dateLabel: "Thu, 12 Nov",
            routineLabel: "Push day A",
            detail: "5 exercises · 48 min",
            weekday: "Thu",
            day: "12",
            recordTag: null,
            label: "Thu, 12 Nov, Push day A, 5 exercises · 48 min",
          },
        ],
      },
    ]);
  });

  it("leaves out a Workout in progress", () => {
    const legs = routine("Legs");
    const done = saveWorkout({ routineId: legs, date: "2026-11-11", startedAt: at(2026, 11, 11) });
    saveWorkout({ routineId: legs, date: "2026-11-12", startedAt: at(2026, 11, 12), inProgress: true });
    const rows = workoutHistory().flatMap((s) => s.data);
    expect(rows.map((r) => r.workoutId)).toEqual([done]);
  });

  it("lists Workouts of every Routine newest first, a later Workout on the same day above the earlier one", () => {
    const push = routine("Push day A");
    const legs = routine("Legs");
    const morning = saveWorkout({ routineId: legs, date: "2026-11-12", startedAt: at(2026, 11, 12, 7) });
    const older = saveWorkout({ routineId: push, date: "2026-11-09", startedAt: at(2026, 11, 9) });
    const evening = saveWorkout({ routineId: push, date: "2026-11-12", startedAt: at(2026, 11, 12, 19) });
    const rows = workoutHistory().flatMap((s) => s.data);
    expect(rows.map((r) => [r.workoutId, r.dateLabel, r.routineLabel])).toEqual([
      [evening, "Thu, 12 Nov", "Push day A"],
      [morning, "Thu, 12 Nov", "Legs"],
      [older, "Mon, 9 Nov", "Push day A"],
    ]);
  });

  it("splits months across a year boundary, the year on the month title only", () => {
    const push = routine("Push day A");
    saveWorkout({ routineId: push, date: "2025-12-30", startedAt: at(2025, 12, 30) });
    saveWorkout({ routineId: push, date: "2026-01-02", startedAt: at(2026, 1, 2) });
    saveWorkout({ routineId: push, date: "2026-02-01", startedAt: at(2026, 2, 1) });
    saveWorkout({ routineId: push, date: "2026-01-05", startedAt: at(2026, 1, 5) });
    expect(workoutHistory().map((s) => [s.title, s.data.map((r) => r.dateLabel)])).toEqual([
      ["February 2026", ["Sun, 1 Feb"]],
      ["January 2026", ["Mon, 5 Jan", "Fri, 2 Jan"]],
      ["December 2025", ["Tue, 30 Dec"]],
    ]);
  });

  it("shows each month once even when a Workout's date and start time disagree on the order", () => {
    // Stored on 31 Oct but stamped on 3 Nov (say, a device clock or time zone change): start-time order is Nov, Oct, Nov.
    const legs = routine("Legs");
    saveWorkout({ routineId: legs, date: "2026-11-05", startedAt: at(2026, 11, 5) });
    saveWorkout({ routineId: legs, date: "2026-10-31", startedAt: at(2026, 11, 3) });
    saveWorkout({ routineId: legs, date: "2026-11-01", startedAt: at(2026, 11, 1) });
    expect(workoutHistory().map((s) => [s.title, s.data.map((r) => r.dateLabel)])).toEqual([
      ["November 2026", ["Thu, 5 Nov", "Sun, 1 Nov"]],
      ["October 2026", ["Sat, 31 Oct"]],
    ]);
  });

  it("keeps a Workout that ran past midnight on the day and month it was started", () => {
    // Started 23:30 on 31 Oct, finished 00:40 on 1 Nov.
    saveWorkout({ routineId: routine("Legs"), date: "2026-10-31", startedAt: new Date(2026, 9, 31, 23, 30).getTime(), minutes: 70 });
    const [section] = workoutHistory();
    expect([section.title, section.data[0].dateLabel]).toEqual(["October 2026", "Sat, 31 Oct"]);
  });

  it("shows a renamed Routine's current name, and `Workout` for a Workout with no Routine", () => {
    const push = routine("Push");
    saveWorkout({ routineId: push, date: "2026-11-10", startedAt: at(2026, 11, 10) });
    saveWorkout({ routineId: null, date: "2026-11-11", startedAt: at(2026, 11, 11) });
    db.update(routines).set({ name: "Push day A" }).where(eq(routines.id, push)).run();
    expect(workoutHistory()[0].data.map((r) => r.routineLabel)).toEqual(["Workout", "Push day A"]);
  });

  it("counts the Workout exercises: `1 exercise`, `4 exercises`", () => {
    const legs = routine("Legs");
    saveWorkout({ routineId: legs, date: "2026-11-11", startedAt: at(2026, 11, 11), exercises: 1, minutes: 30 });
    saveWorkout({ routineId: legs, date: "2026-11-10", startedAt: at(2026, 11, 10), exercises: 4, minutes: 30 });
    expect(workoutHistory()[0].data.map((r) => r.detail)).toEqual(["1 exercise · 30 min", "4 exercises · 30 min"]);
  });

  it("does not count an exercise whose only done sets are warm-ups", () => {
    logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12), minutes: 48 }, [
      { name: "Barbell bench press", position: 0, sets: [{ weight: 40, reps: 10, warmup: true }, { weight: 60, reps: 8 }, { weight: 60, reps: 8 }] },
      { name: "Overhead press", position: 1, sets: [{ weight: 20, reps: 10, warmup: true }, { weight: 40, reps: 8, done: false }] },
    ]);
    expect(workoutHistory()[0].data.map((r) => r.detail)).toEqual(["1 exercise · 48 min"]);
  });

  it("shows the duration floored to minutes, in hours past an hour, with no cap", () => {
    const legs = routine("Legs");
    const durations: [number, string][] = [
      [0.5, "0 min"],
      [48, "48 min"],
      [60, "1 h"],
      [72.9, "1 h 12 min"],
      [185, "3 h 5 min"],
    ];
    durations.forEach(([minutes], i) => saveWorkout({ routineId: legs, date: "2026-11-01", startedAt: at(2026, 11, 1, 6 - i), minutes, exercises: 2 }));
    expect(workoutHistory()[0].data.map((r) => r.detail)).toEqual(durations.map(([, text]) => `2 exercises · ${text}`));
  });
});

interface LoggedSet {
  /** The weight as typed, in `unit` (kg when absent). */
  weight: number;
  unit?: "kg" | "lb";
  reps: number;
  /** Set index; defaults to the order given. */
  idx?: number;
  done?: boolean;
  warmup?: boolean;
}

interface LoggedExercise {
  name: string;
  loadType?: "weighted" | "bodyweight";
  position: number;
  /** Stored Target `[kg, reps]`, or null for none. */
  target?: [number, number] | null;
  deload?: boolean;
  /** Defaults to one done Working set: Finish keeps only exercises with a set done. */
  sets?: LoggedSet[];
}

/** A Workout with exercises in the given shape; returns its id. */
function logWorkout(workout: SavedWorkout, logged: LoggedExercise[]): number {
  const id = saveWorkout({ ...workout, exercises: 0 });
  for (const { name, loadType = "weighted", position, target = null, deload = false, sets: loggedSets = [{ weight: 60, reps: 8 }] } of logged) {
    const exercise = db.insert(exercises).values({ name, equipment: "barbell", loadType }).returning().get();
    const we = db
      .insert(workoutExercises)
      .values({ workoutId: id, exerciseId: exercise.id, position, targetWeightKg: target?.[0] ?? null, targetReps: target?.[1] ?? null, isDeload: deload })
      .returning()
      .get();
    loggedSets.forEach(({ weight, unit = "kg", reps, idx, done = true, warmup = false }, i) => {
      db.insert(sets)
        .values({ workoutExerciseId: we.id, exerciseId: exercise.id, idx: idx ?? i, weight, weightUnit: unit, reps, done, isWarmup: warmup })
        .run();
    });
  }
  return id;
}

describe("pastWorkout", () => {
  it("heads the Workout with its Routine's current name, and the date and duration as History shows them", () => {
    const push = routine("Push");
    const id = logWorkout({ routineId: push, date: "2026-11-12", startedAt: at(2026, 11, 12), minutes: 72 }, []);
    db.update(routines).set({ name: "Push day A" }).where(eq(routines.id, push)).run();
    expect(pastWorkout(id, "kg")).toMatchObject({ routineLabel: "Push day A", detail: "Thu, 12 Nov · 1 h 12 min · 0 exercises" });
  });

  it("heads a Workout with no Routine `Workout`", () => {
    const id = logWorkout({ routineId: null, date: "2026-11-09", startedAt: at(2026, 11, 9), minutes: 48 }, []);
    expect(pastWorkout(id, "kg")).toMatchObject({ routineLabel: "Workout", detail: "Mon, 9 Nov · 48 min · 0 exercises" });
  });

  it("shows one card per Workout exercise, in the order they had in the Workout", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Overhead press", position: 1 },
      { name: "Dips", position: 2 },
      { name: "Barbell bench press", position: 0 },
    ]);
    expect(pastWorkout(id, "kg")?.cards.map((c) => c.name)).toEqual(["Barbell bench press", "Overhead press", "Dips"]);
  });

  it("shows a weighted Target like its sets: exact in its own Unit, ≈ and one decimal in the other, never snapped", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Barbell bench press", position: 0, target: [62.5, 8] },
    ]);
    expect(pastWorkout(id, "kg")?.cards[0].target).toBe("Target 62.5 kg × 8");
    expect(pastWorkout(id, "lb")?.cards[0].target).toBe("Target ≈137.8 lb × 8");
  });

  it("shows a Target set in lb exactly in lb: 140 lb, not 140.0000001", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Barbell bench press", position: 0, target: [140 * 0.45359237, 8], sets: [{ weight: 140, unit: "lb", reps: 8 }] },
    ]);
    db.update(workoutExercises).set({ targetUnit: "lb" }).where(eq(workoutExercises.workoutId, id)).run();
    expect(pastWorkout(id, "lb")?.cards[0]).toMatchObject({ target: "Target 140 lb × 8", chips: ["140 × 8"] });
    expect(pastWorkout(id, "kg")?.cards[0]).toMatchObject({ target: "Target ≈63.5 kg × 8", chips: ["≈63.5 × 8"] });
  });

  it("shows a bodyweight exercise's Target in reps", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Dips", loadType: "bodyweight", position: 0, target: [0, 10] },
    ]);
    expect(pastWorkout(id, "lb")?.cards[0].target).toBe("Target 10 reps");
  });

  it("shows no Target on an exercise's first workout", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Barbell bench press", position: 0, target: null, sets: [{ weight: 60, reps: 8 }] },
    ]);
    expect(pastWorkout(id, "kg")?.cards[0].target).toBeNull();
  });

  it("shows one chip per done Working set, in set order, leaving out warm-ups and sets not done", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      {
        name: "Barbell bench press",
        position: 0,
        target: [62.5, 8],
        sets: [
          { idx: 3, weight: 62.5, reps: 7 },
          { idx: 0, weight: 40, reps: 10, warmup: true },
          { idx: 1, weight: 62.5, reps: 8 },
          { idx: 4, weight: 62.5, reps: 6, done: false },
          { idx: 2, weight: 60, reps: 8 },
        ],
      },
    ]);
    expect(pastWorkout(id, "kg")?.cards[0].chips).toEqual(["62.5 × 8", "60 × 8", "62.5 × 7"]);
  });

  it("shows a done extra set (Add set) as a chip: hit target when it beats the Target, below when it falls short, nothing for an undone one", () => {
    const sets3 = [
      { idx: 0, weight: 62.5, reps: 8 },
      { idx: 1, weight: 62.5, reps: 8 },
      { idx: 2, weight: 62.5, reps: 8 },
    ];
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      {
        name: "Barbell bench press",
        position: 0,
        target: [62.5, 8],
        sets: [...sets3, { idx: 3, weight: 65, reps: 8 }, { idx: 4, weight: 62.5, reps: 5 }, { idx: 5, weight: 62.5, reps: 8, done: false }],
      },
    ]);
    const card = pastWorkout(id, "kg")?.cards[0];
    expect(card?.chips).toEqual(["62.5 × 8", "62.5 × 8", "62.5 × 8", "65 × 8", "62.5 × 5"]);
    expect(card?.sets.slice(3).map((s) => s.description)).toEqual(["Set 4, 65 × 8, hit target", "Set 5, 62.5 × 5, below target"]);
  });

  it("describes each set against the Target, and counts the exercises in the header", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12), minutes: 48 }, [
      { name: "Barbell bench press", position: 0, target: [62.5, 8], sets: [{ weight: 62.5, reps: 8 }, { weight: 62.5, reps: 7 }] },
    ]);
    const workout = pastWorkout(id, "kg");
    expect(workout?.detail).toBe("Thu, 12 Nov · 48 min · 1 exercise");
    expect(workout?.cards[0].sets.map((s) => s.description)).toEqual(["Set 1, 62.5 × 8, hit target", "Set 2, 62.5 × 7, below target"]);
  });

  it("flags the exercise that set a record in this Workout, and counts it on the History row", () => {
    const routineId = routine("Push day A");
    logWorkout({ routineId, date: "2026-11-05", startedAt: at(2026, 11, 5) }, [{ name: "Bench", position: 0, target: [60, 8], sets: [{ weight: 60, reps: 8 }] }]);
    const exercise = db.select().from(exercises).get()!;
    const heavier = saveWorkout({ routineId, date: "2026-11-12", startedAt: at(2026, 11, 12), exercises: 0 });
    const we = db.insert(workoutExercises).values({ workoutId: heavier, exerciseId: exercise.id, position: 0, targetWeightKg: 60, targetReps: 8 }).returning().get();
    db.insert(sets).values({ workoutExerciseId: we.id, exerciseId: exercise.id, idx: 0, weight: 70, weightUnit: "kg", reps: 8, done: true }).run();
    expect(pastWorkout(heavier, "kg")?.cards[0].newRecord).toBe(true);
    const row = workoutHistory()[0].data[0];
    expect(row.workoutId).toBe(heavier);
    expect(row.recordTag).toBe("3 records");
  });

  it("shows no card for an exercise whose only done sets are warm-ups", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Barbell bench press", position: 0, target: [60, 8], sets: [{ weight: 40, reps: 10, warmup: true }, { weight: 60, reps: 8 }] },
      { name: "Overhead press", position: 1, target: [40, 8], sets: [{ weight: 20, reps: 10, warmup: true }, { weight: 40, reps: 8, done: false }] },
    ]);
    expect(pastWorkout(id, "kg")?.cards.map((c) => [c.name, c.chips])).toEqual([["Barbell bench press", ["60 × 8"]]]);
  });

  it("shows a chip logged in the other Unit converted to one decimal with ≈, never a plate weight", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Barbell bench press", position: 0, target: [62.5, 8], sets: [{ weight: 62.5, reps: 8 }] },
    ]);
    expect(pastWorkout(id, "lb")?.cards[0]).toMatchObject({ target: "Target ≈137.8 lb × 8", chips: ["≈137.8 × 8"] });
  });

  it("shows a chip exactly in the Unit it was logged in: 45 lb is 45 in lb and ≈20.4 in kg", () => {
    const id = logWorkout({ routineId: routine("Pull"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Lat pulldown", position: 0, sets: [{ weight: 45, unit: "lb", reps: 10 }] },
    ]);
    expect(pastWorkout(id, "lb")?.cards[0].chips).toEqual(["45 × 10"]);
    expect(pastWorkout(id, "kg")?.cards[0].chips).toEqual(["≈20.4 × 10"]);
  });

  it("shows a set with no weight in reps: `9 reps`, `1 rep`", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Dips", loadType: "bodyweight", position: 0, target: [0, 10], sets: [{ weight: 0, reps: 9 }, { weight: 0, reps: 1 }] },
    ]);
    expect(pastWorkout(id, "kg")?.cards[0].chips).toEqual(["9 reps", "1 rep"]);
  });

  it("keeps added weight logged on a bodyweight exercise: `10 × 8`", () => {
    const id = logWorkout({ routineId: routine("Push day A"), date: "2026-11-12", startedAt: at(2026, 11, 12) }, [
      { name: "Dips", loadType: "bodyweight", position: 0, target: [0, 8], sets: [{ weight: 10, reps: 8 }] },
    ]);
    expect(pastWorkout(id, "kg")?.cards[0].chips).toEqual(["10 × 8"]);
  });

  it("returns nothing for an unknown id or a Workout in progress", () => {
    const live = logWorkout({ routineId: routine("Legs"), date: "2026-11-12", startedAt: at(2026, 11, 12), inProgress: true }, [
      { name: "Squat", position: 0, target: [100, 5], sets: [{ weight: 100, reps: 5 }] },
    ]);
    expect(pastWorkout(live, "kg")).toBeNull();
    expect(pastWorkout(live + 1, "kg")).toBeNull();
  });
});
