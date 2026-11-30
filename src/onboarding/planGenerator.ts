import { EXERCISE_LISTS, type RoutineType } from "./planLists";
import type { Equipment, Experience, Goal, QuestionsDraft } from "./questionsDraft";

/**
 * The plan generator: a questions draft in, a plan out. Pure: reads nothing but the draft and the exercise lists,
 * so the same draft always gives the same plan. Quick start, Your plan and the finish call all use it.
 */

export interface PlanSetup {
  sets: number;
  repMin: number;
  repMax: number;
  restS: number;
}

export interface PlanRoutine {
  name: RoutineType;
  /** Days bitmask, Monday = bit 0 (see `routineDays`). */
  days: number;
  /** Library exercise names, in order. */
  exercises: string[];
  /** One setup for every exercise of the routine. */
  setup: PlanSetup;
}

/** A plan: routines in creation order. Empty means "no routines". */
export type Plan = readonly PlanRoutine[];

/** Routine order across the ticked days (by position), for 2 to 6 days. */
const ROTATION: Record<number, readonly RoutineType[]> = {
  2: ["Upper", "Lower"],
  3: ["Full body A", "Full body B", "Full body A"],
  4: ["Upper", "Lower", "Upper", "Lower"],
  5: ["Push", "Pull", "Legs", "Push", "Pull"],
  6: ["Push", "Pull", "Legs", "Push", "Pull", "Legs"],
};

/** Richest first. */
const LEVEL_ORDER: readonly Equipment[] = ["full-gym", "home-barbell", "dumbbells", "bodyweight"];

/** The richest ticked level; nothing ticked means Full gym. */
export function equipmentLevel(equipment: readonly Equipment[]): Equipment {
  return LEVEL_ORDER.find((l) => equipment.includes(l)) ?? "full-gym";
}

const BASE_SETUP: Record<Goal, PlanSetup> = {
  "get-stronger": { sets: 4, repMin: 3, repMax: 6, restS: 150 },
  "build-muscle": { sets: 3, repMin: 8, repMax: 12, restS: 90 },
  "stay-fit": { sets: 3, repMin: 10, repMax: 15, restS: 60 },
  "lose-fat": { sets: 3, repMin: 8, repMax: 12, restS: 60 },
};

function setupFor(goal: Goal, experience: Experience): PlanSetup {
  const base = BASE_SETUP[goal];
  return { ...base, sets: experience === "experienced" ? base.sets + 1 : base.sets };
}

export function generatePlan(draft: QuestionsDraft): Plan {
  const order = ROTATION[draft.days.length];
  if (!order) return [];
  const lists = EXERCISE_LISTS[equipmentLevel(draft.equipment)] ?? EXERCISE_LISTS["full-gym"];
  if (!lists) return [];
  const count = draft.experience === "just-starting" ? 4 : 5;
  const setup = setupFor(draft.goal, draft.experience);
  const names = [...new Set(order)];
  return names.map((name) => ({
    name,
    days: order.reduce((mask, n, i) => (n === name ? mask | (1 << draft.days[i]) : mask), 0),
    exercises: lists[name].slice(0, count),
    setup: { ...setup },
  }));
}
