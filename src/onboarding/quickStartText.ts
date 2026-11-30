import { DAY_LABELS, isDaySet } from "@/routines/routineDays";

import type { QuestionRoute } from "./questionFlow";
import { defaultDraft, EQUIPMENT_LABELS, EXPERIENCE_LABELS, GOAL_LABELS, scheduleCount, type QuestionsDraft } from "./questionsDraft";
import { QUICK_START_PLAN } from "./quickStartPlan";

export interface QuickStartDefaultRow {
  label: string;
  value: string;
  /** True while the row shows the Quick start default (it gets the "Default" tag). */
  isDefault: boolean;
  /** The question a tap on the row opens. */
  route: QuestionRoute;
}

export interface QuickStartPlanRow {
  /** The day badge, e.g. "Mon, Fri". */
  days: string;
  name: string;
  /** The real exercise names and the count, e.g. "Barbell Squat, Leg Press · 4 exercises". */
  subtitle: string;
}

/** Pure: the four answer rows as Quick start lists them. Not `answered` (Skip, or no questions yet): the defaults, tagged. Answered: the lifter's own answers, untagged. */
export function quickStartDefaultRows(d: QuestionsDraft = defaultDraft(), answered = false): QuickStartDefaultRow[] {
  const days = d.days.map((i) => DAY_LABELS[i]).join(", ");
  const base = defaultDraft();
  const sameSet = (a: readonly (string | number)[], b: readonly (string | number)[]) => a.length === b.length && a.every((x) => b.includes(x));
  // A row keeps its tag until the lifter has answered, and a row they changed is theirs, never "Default".
  const tag = (same: boolean) => !answered && same;
  const equipment = d.equipment.length === 0 ? EQUIPMENT_LABELS["full-gym"] : d.equipment.map((e) => EQUIPMENT_LABELS[e]).join(", ");
  return [
    { label: "Goal", value: GOAL_LABELS[d.goal], isDefault: tag(d.goal === base.goal), route: "/goal" },
    { label: "Experience", value: EXPERIENCE_LABELS[d.experience], isDefault: tag(d.experience === base.experience), route: "/experience" },
    { label: "Schedule", value: `${scheduleCount(d)} days · ${days}`, isDefault: tag(sameSet(d.days, base.days)), route: "/schedule" },
    { label: "Equipment", value: equipment, isDefault: tag(sameSet(d.equipment.length === 0 ? ["full-gym"] : d.equipment, base.equipment)), route: "/equipment" },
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
