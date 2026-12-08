import { asc, eq } from "drizzle-orm";

import type { Db } from "@/db/client";
import { exercises, sets, workoutExercises, workouts } from "@/db/schema";

import { addSet, loadWorkout } from "./workoutQueries";

// `addSet` writes through the app's `db`; point that at an in-memory database with every migration applied.
jest.mock("@/db/client", () => ({ db: jest.requireActual("../../test-support/testDb").createTestDb() }));
const db: Db = jest.requireMock("@/db/client").db;

/** One workout exercise whose sets sit at the given stored positions. */
function seed(idxs: number[]) {
  const exercise = db.insert(exercises).values({ name: "Bench press", equipment: "barbell", loadType: "weighted" }).returning().get();
  const workout = db.insert(workouts).values({ startedAt: 1, date: "2026-11-18" }).returning().get();
  const we = db.insert(workoutExercises).values({ workoutId: workout.id, exerciseId: exercise.id, position: 0 }).returning().get();
  for (const idx of idxs) {
    db.insert(sets).values({ workoutExerciseId: we.id, exerciseId: exercise.id, idx, weight: 60, weightUnit: "kg", reps: 8 }).run();
  }
  return { workoutId: workout.id, weId: we.id };
}

describe("addSet", () => {
  it("saves the new set after the highest stored position, not at the row count", async () => {
    const { workoutId, weId } = seed([0, 2, 5]);
    const rows = (await loadWorkout(workoutId))!.exercises[0].rows;
    expect(rows).toHaveLength(3);

    const next = addSet(rows, "kg", 2.5);

    expect(next).toHaveLength(4);
    const stored = db.select().from(sets).where(eq(sets.workoutExerciseId, weId)).orderBy(asc(sets.idx)).all();
    expect(stored.map((s) => s.idx)).toEqual([0, 2, 5, 6]);
  });

  it("appends right after contiguous positions", async () => {
    const { workoutId, weId } = seed([0, 1]);
    addSet((await loadWorkout(workoutId))!.exercises[0].rows, "kg", 2.5);
    const stored = db.select().from(sets).where(eq(sets.workoutExerciseId, weId)).orderBy(asc(sets.idx)).all();
    expect(stored.map((s) => s.idx)).toEqual([0, 1, 2]);
  });
});
