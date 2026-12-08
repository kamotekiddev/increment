import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { workoutHistory } from "@/history/historyQueries";

import { pickerExercises, type PickerExercise } from "./progressQueries";

export interface ProgressExtras {
  /** Every exercise Progress can show, most recently trained first (the chip row and Choose exercise read it). */
  exercises: PickerExercise[];
  /** The last finished workout's date (`Thu, 12 Nov`), or null before the first. */
  lastWorkoutDate: string | null;
}

/** What the Progress chips and the Workout history row need, re-read each time the tab gains focus. */
export function useProgressExtras(): ProgressExtras {
  const [extras, setExtras] = useState<ProgressExtras>({ exercises: [], lastWorkoutDate: null });
  useFocusEffect(
    useCallback(() => {
      setExtras({ exercises: pickerExercises(), lastWorkoutDate: workoutHistory()[0]?.data[0]?.dateLabel ?? null });
    }, []),
  );
  return extras;
}
