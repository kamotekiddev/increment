import { DAY_LABELS, isDaySet } from "@/routines/routineDays";

import { defaultDraft, EQUIPMENT_LABELS, EXPERIENCE_LABELS, GOAL_LABELS, scheduleCount } from "./questionsDraft";
import { QUICK_START_PLAN } from "./quickStartPlan";

export interface QuickStartDefaultRow {
  label: string;
  value: string;
}

export interface QuickStartPlanRow {
  /** The day badge, e.g. "Mon, Fri". */
  days: string;
  name: string;
  /** The real exercise names and the count, e.g. "Barbell Squat, Leg Press · 4 exercises". */
  subtitle: string;
}

/** Pure: the four Quick start defaults as Quick start lists them, read from the questions draft's defaults. */
export function quickStartDefaultRows(): QuickStartDefaultRow[] {
  const d = defaultDraft();
  const days = d.days.map((i) => DAY_LABELS[i]).join(", ");
  return [
    { label: "Goal", value: GOAL_LABELS[d.goal] },
    { label: "Experience", value: EXPERIENCE_LABELS[d.experience] },
    { label: "Schedule", value: `${scheduleCount(d)} days · ${days}` },
    { label: "Equipment", value: d.equipment.map((e) => EQUIPMENT_LABELS[e]).join(", ") },
  ];
}

/** Pure: "Mon, Fri", in week order starting Monday. */
function badge(mask: number): string {
  return DAY_LABELS.filter((_, i) => isDaySet(mask, i)).join(", ");
}

/** Pure: one row per routine of the hard-coded Starter plan, so the screen never repeats the plan's text. */
export function quickStartPlanRows(): QuickStartPlanRow[] {
  return QUICK_START_PLAN.map((r) => ({
    days: badge(r.days),
    name: r.name,
    subtitle: `${r.exercises.join(", ")} · ${r.exercises.length} exercises`,
  }));
}
