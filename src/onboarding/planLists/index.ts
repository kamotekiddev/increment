import type { Equipment } from "../questionsDraft";
import { BODYWEIGHT } from "./bodyweight";
import { DUMBBELLS } from "./dumbbells";
import { FULL_GYM } from "./fullGym";
import { HOME_BARBELL } from "./homeBarbell";
import type { ExerciseLists } from "./types";

export type { ExerciseLists, RoutineType } from "./types";

/**
 * The lists per equipment level, one file per level. A level without an entry falls back to Full gym.
 * Add a level by creating its file and adding its line below.
 */
export const EXERCISE_LISTS: Readonly<Partial<Record<Equipment, ExerciseLists>>> = {
  "full-gym": FULL_GYM,

  "home-barbell": HOME_BARBELL,

  dumbbells: DUMBBELLS,

  bodyweight: BODYWEIGHT,
};
