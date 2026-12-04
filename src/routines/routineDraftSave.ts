import { and, eq, notInArray } from "drizzle-orm";

import type { Db } from "@/db/client";
import { routineExercises, routines } from "@/db/schema";

import { insertRoutine } from "./routineInsert";
import type { RoutineDraft } from "./routineDraft";

/** The database or a transaction on it, with everything the save needs. */
export type DraftDb = Pick<Db, "select" | "insert" | "update" | "delete">;

/**
 * Writes a draft: creates the routine (no `routineId`) or updates it, then makes its exercise rows match the draft.
 * Deletes run first, so an exercise removed and added back does not meet its old row's unique (routine, exercise) index.
 * Returns the routine id. Synchronous, to run inside `db.transaction`.
 */
export function writeDraft(q: DraftDb, draft: RoutineDraft): number {
  const routineId = draft.routineId ?? insertRoutine(q, draft.name, draft.days);
  if (draft.routineId !== null) {
    q.update(routines).set({ name: draft.name, days: draft.days }).where(eq(routines.id, routineId)).run();
    const keep = draft.exercises.flatMap((e) => (e.savedId === null ? [] : [e.savedId]));
    q.delete(routineExercises)
      .where(keep.length === 0 ? eq(routineExercises.routineId, routineId) : and(eq(routineExercises.routineId, routineId), notInArray(routineExercises.id, keep)))
      .run();
  }
  draft.exercises.forEach((e, position) => {
    const values = { position, sets: e.sets, repMin: e.repMin, repMax: e.repMax, restS: e.restS, rule: e.rule, stepKg: e.stepKg, stepLb: e.stepLb };
    if (e.savedId === null) q.insert(routineExercises).values({ routineId, exerciseId: e.exerciseId, ...values }).run();
    else q.update(routineExercises).set(values).where(eq(routineExercises.id, e.savedId)).run();
  });
  return routineId;
}
