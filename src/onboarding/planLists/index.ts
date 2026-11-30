import type { Equipment } from "../questionsDraft";
import { BODYWEIGHT } from "./bodyweight";
import { FULL_GYM } from "./fullGym";
import type { ExerciseLists } from "./types";

export type { ExerciseLists, RoutineType } from "./types";

/**
 * The lists per equipment level, one file per level. A level without an entry falls back to Full gym.
 * Add a level by creating its file and adding its line below.
 */
export const EXERCISE_LISTS: Readonly<Partial<Record<Equipment, ExerciseLists>>> = {
  "full-gym": FULL_GYM,

  // "home-barbell": (ticket 02)

  // dumbbells: (ticket 02/03)

  bodyweight: BODYWEIGHT,
};
