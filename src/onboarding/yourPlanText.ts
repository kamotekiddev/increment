import { DAY_LABELS, DISPLAY_ORDER, dayName, isDaySet } from "@/routines/routineDays";

import { equipmentLevel, type Plan } from "./planGenerator";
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

/** Pure: the answers the plan was built from (the days are in the summary). Equipment is the level the plan used (richest ticked, none reads Full gym). */
export function yourPlanChips(d: QuestionsDraft): string[] {
  return [GOAL_LABELS[d.goal], EXPERIENCE_LABELS[d.experience], EQUIPMENT_LABELS[equipmentLevel(d.equipment)], d.units];
}

/** Pure: "1 exercise", "4 exercises". */
export function exerciseCountLabel(count: number): string {
  return `${count} ${count === 1 ? "exercise" : "exercises"}`;
}

/** One day of the week list: its short label, and the routine on it (null on a rest day). */
export interface WeekDay {
  day: number;
  label: string;
  routine: { name: string; subtitle: string; exerciseCount: number; label: string } | null;
}

/** Pure: the seven days, Sunday first, each with the routine of the plan on it. `subtitle` is the muscles line and the count. */
export function yourPlanWeek(plan: Plan): WeekDay[] {
  return DISPLAY_ORDER.map((day) => {
    const r = plan.find((x) => isDaySet(x.days, day));
    return {
      day,
      label: DAY_LABELS[day],
      routine: r
        ? {
            name: r.name,
            subtitle: `${MUSCLES[r.name]} · ${exerciseCountLabel(r.exercises.length)}`,
            exerciseCount: r.exercises.length,
            label: `${dayName(day)}, ${r.name}, ${exerciseCountLabel(r.exercises.length)}`,
          }
        : null,
    };
  });
}
