import { daysLabel } from "@/routines/routineDays";

import { equipmentLevel, type Plan } from "./planGenerator";
import { planRowLabel } from "./planRowLabel";
import type { RoutineType } from "./planLists";
import { EQUIPMENT_LABELS, EXPERIENCE_LABELS, GOAL_LABELS, scheduleCount, splitFor, type QuestionsDraft } from "./questionsDraft";

/** Fixed copy: what each routine type trains, in the style of the `OnbPlan` frame. */
export const MUSCLES: Record<RoutineType, string> = {
  Upper: "Chest, back, shoulders, arms",
  Lower: "Quads, hamstrings, glutes, calves",
  "Full body A": "Legs, chest, back, shoulders",
  "Full body B": "Legs, back, chest, arms",
  Push: "Chest, shoulders, triceps",
  Pull: "Back, rear delts, biceps",
  Legs: "Quads, hamstrings, glutes, calves",
};

export interface YourPlanRow {
  /** The routine's days, in the wording the Routines tab uses, e.g. "Mon · Thu". */
  days: string;
  name: string;
  /** The muscles line and the count, e.g. "Chest, back, shoulders, arms · 4 exercises". */
  subtitle: string;
  /** The one spoken line for the row, e.g. "Upper, Monday and Thursday, 4 exercises". */
  label: string;
}

/** The note under the plan. The plan holds no weights, and a first workout has no Target (blank weight), so the lifter picks them. */
export const YOUR_PLAN_NOTE = "Pick your own starting weights. Log your first workout and Increment will tell you when to add more.";

/** Pure: Start training needs routines to create. The generator returns none for a day count it has no split for. */
export function canStartTraining(plan: Plan): boolean {
  return plan.length > 0;
}

export const START_TRAINING_LABEL = "Start training";
export const BUILD_OWN_LABEL = "I’ll build my own routines";

/** Pure: "An Upper/Lower split, 2 days a week." */
export function yourPlanSummary(d: QuestionsDraft): string {
  const split = splitFor(scheduleCount(d));
  const article = /^[AEIOU]/i.test(split) ? "An" : "A";
  return `${article} ${split} split, ${scheduleCount(d)} days a week.`;
}

/** Pure: the answers the plan was built from. Equipment is the level the plan used (richest ticked, none reads Full gym). */
export function yourPlanChips(d: QuestionsDraft): string[] {
  return [GOAL_LABELS[d.goal], EXPERIENCE_LABELS[d.experience], `${scheduleCount(d)} days`, EQUIPMENT_LABELS[equipmentLevel(d.equipment)], d.units];
}

/** Pure: one row per routine of the plan. */
export function yourPlanRows(plan: Plan): YourPlanRow[] {
  return plan.map((r) => ({
    days: daysLabel(r.days),
    name: r.name,
    subtitle: `${MUSCLES[r.name]} · ${r.exercises.length} exercises`,
    label: planRowLabel({ name: r.name, days: r.days, exerciseCount: r.exercises.length }),
  }));
}
