import { filterExercises, type ExerciseSummary } from "@/library/filterExercises";
import { MUSCLE_GROUPS, muscleGroupsOf } from "@/library/muscleGroups";

export interface PickerSection<T> {
  title: string;
  items: T[];
}

/**
 * Pure: the exercises matching `search`, grouped under their main muscle group in the design's order (Chest, Back,
 * Legs, Shoulders, Arms, Core), A-Z inside each. An exercise with no known group goes under "Other", last.
 */
export function pickerSections<T extends ExerciseSummary>(exercises: readonly T[], search: string): PickerSection<T>[] {
  const matching = filterExercises(exercises, { search, group: null });
  const sections: PickerSection<T>[] = MUSCLE_GROUPS.map((title) => ({ title, items: [] }));
  const other: PickerSection<T> = { title: "Other", items: [] };
  for (const exercise of matching) {
    const group = muscleGroupsOf(exercise.muscles)[0];
    (sections.find((s) => s.title === group) ?? other).items.push(exercise);
  }
  return [...sections, other].filter((s) => s.items.length > 0);
}
