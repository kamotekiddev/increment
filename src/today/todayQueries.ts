import { and, asc, eq, gte, isNotNull, lt } from "drizzle-orm";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import { db } from "@/db/client";
import { exercises, routineExercises, workouts } from "@/db/schema";
import { nextTarget } from "@/engine";
import { useLockedRoutineIds } from "@/routines/lockedRoutines";
import { useRoutines } from "@/routines/routineQueries";
import { useUnit } from "@/settings";
import { jumpKgFor, type Unit } from "@/units";
import { useInProgressOnFocus } from "@/workout/inProgressQueries";
import { toHistory } from "@/workout/historyInputs";
import { jumpColumns, pastExercises } from "@/workout/workoutQueries";

import { toTodayInput } from "./todayInput";
import { toNextPreview, type NextPreview } from "./nextPreview";
import type { FinishedWorkout, TodayInput } from "./todayState";
import { weekEnd, weekStart } from "./week";

/** Finished Workouts (not discarded, not in progress) that started in the local week containing `now`. */
export function findFinishedThisWeek(now: number): FinishedWorkout[] {
  return db
    .select({ routineId: workouts.routineId, startedAt: workouts.startedAt })
    .from(workouts)
    .where(and(isNotNull(workouts.finishedAt), gte(workouts.startedAt, weekStart(now)), lt(workouts.startedAt, weekEnd(now))))
    .all();
}

function readWeek() {
  const now = Date.now();
  return { now, finished: findFinishedThisWeek(now) };
}

/**
 * Everything Today needs, as the builder's input, re-read each time the screen gains focus (Finish,
 * Discard and a Routine's days change all happen on other screens). Undefined until the Routines
 * first load. Pass the result to `buildToday`.
 */
export function useTodayData(refreshKey = 0): TodayInput | undefined {
  const routines = useRoutines();
  const lockedIds = useLockedRoutineIds(routines);
  const inProgress = useInProgressOnFocus();
  const [week, setWeek] = useState(readWeek);
  useFocusEffect(
    useCallback(() => {
      setWeek(readWeek());
      // `refreshKey` is a real trigger, not read in the body: a new value (a new local day while
      // the screen is open) re-runs this effect to re-read the week.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshKey]),
  );
  return useMemo(
    () => (routines && lockedIds ? toTodayInput(week.now, routines, week.finished, inProgress, lockedIds) : undefined),
    [routines, inProgress, week, lockedIds],
  );
}

/**
 * Every exercise of a Routine with the Target each would get if started now: the same history
 * and engine call Start uses (finished workouts of this Routine only, each routine exercise's Jump for
 * `unit`), without writing anything.
 */
export function loadNextPreview(routineId: number, unit: Unit): NextPreview {
  const planned = db
    .select({
      exerciseId: routineExercises.exerciseId,
      name: exercises.name,
      equipment: exercises.equipment,
      loadType: exercises.loadType,
      sets: routineExercises.sets,
      repMin: routineExercises.repMin,
      repMax: routineExercises.repMax,
      rule: routineExercises.rule,
      ...jumpColumns,
    })
    .from(routineExercises)
    .innerJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .where(eq(routineExercises.routineId, routineId))
    .orderBy(asc(routineExercises.position), asc(routineExercises.id))
    .all();
  const first = planned.map((ex) => ({
    name: ex.name,
    equipment: ex.equipment,
    loadType: ex.loadType,
    target: nextTarget({
      rule: ex.rule,
      planned: { sets: ex.sets, repMin: ex.repMin, repMax: ex.repMax },
      loadType: ex.loadType,
      history: toHistory(pastExercises(db, routineId, ex.exerciseId), ex.sets),
      jumpKg: jumpKgFor(ex, unit),
      unit,
    }).target,
  }));
  return toNextPreview(first, unit);
}

/** The Next Routine's preview, read as soon as the routine changes and again each time the screen gains focus (a finished workout moves the Targets). Undefined with no Routine. */
export function useNextPreview(routineId: number | undefined): NextPreview | undefined {
  const { unit } = useUnit();
  const [focusTick, setFocusTick] = useState(0);
  useFocusEffect(useCallback(() => setFocusTick((t) => t + 1), []));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- focusTick only forces a re-read on focus.
  return useMemo(() => (routineId === undefined ? undefined : loadNextPreview(routineId, unit)), [routineId, unit, focusTick]);
}
