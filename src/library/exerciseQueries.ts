import { count, eq } from "drizzle-orm";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { db } from "@/db/client";
import { exercises, routineExercises } from "@/db/schema";

import type { PickedExercise } from "@/routines/routineDraft";

import type { ExerciseSummary } from "./filterExercises";

export type Exercise = typeof exercises.$inferSelect;

/** A list row: the summary plus the load type (the routine picker needs it for the default rule). */
export type LibraryExercise = ExerciseSummary & { loadType: Exercise["loadType"]; equipment: string };

/** Every exercise, library and custom, reloaded each time the screen gains focus. Empty until the query returns. */
export function useExercises(): LibraryExercise[] {
  const [rows, setRows] = useState<LibraryExercise[]>([]);

  useFocusEffect(
    useCallback(() => {
      let live = true;
      db.select({
        id: exercises.id,
        name: exercises.name,
        muscles: exercises.muscles,
        loadType: exercises.loadType,
        equipment: exercises.equipment,
      })
        .from(exercises)
        .then((result) => {
          if (live) setRows(result);
        });
      return () => {
        live = false;
      };
    }, []),
  );

  return rows;
}

/**
 * How many routines each exercise is in, by exercise id; exercises in none are absent.
 * Reloaded each time the screen gains focus, so it is current after editing a routine.
 */
export function useRoutineCounts(): ReadonlyMap<number, number> {
  const [counts, setCounts] = useState<ReadonlyMap<number, number>>(new Map());
  useFocusEffect(
    useCallback(() => {
      let live = true;
      // One row per routine and exercise (unique index), so the row count is the routine count.
      db.select({ exerciseId: routineExercises.exerciseId, routines: count() })
        .from(routineExercises)
        .groupBy(routineExercises.exerciseId)
        .then((rows) => {
          if (live) setCounts(new Map(rows.map((r) => [r.exerciseId, r.routines])));
        });
      return () => {
        live = false;
      };
    }, []),
  );
  return counts;
}

/** One exercise by id: undefined while loading, null when no exercise has that id. Reloaded on focus, so an edit shows on return. */
export function useExercise(id: number): Exercise | null | undefined {
  const [exercise, setExercise] = useState<Exercise | null | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      let live = true;
      db.select()
        .from(exercises)
        .where(eq(exercises.id, id))
        .then((rows) => {
          if (live) setExercise(rows[0] ?? null);
        });
      return () => {
        live = false;
      };
    }, [id]),
  );

  return exercise;
}

/** The ids of the routines that hold this exercise, read when the "Add to routine" sheet opens. */
export function routineIdsWith(exerciseId: number): Set<number> {
  const rows = db.select({ routineId: routineExercises.routineId }).from(routineExercises).where(eq(routineExercises.exerciseId, exerciseId)).all();
  return new Set(rows.map((r) => r.routineId));
}

/** One exercise as a routine takes it (name, muscles, equipment, load type), or null for an unknown id. */
export function loadPicked(exerciseId: number): PickedExercise | null {
  const row = db.select().from(exercises).where(eq(exercises.id, exerciseId)).get();
  return row ? { exerciseId: row.id, name: row.name, muscles: row.muscles, equipment: row.equipment, loadType: row.loadType } : null;
}
