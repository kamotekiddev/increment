import type { Unit } from "@/units";

/**
 * The questions draft: the lifter's answers while onboarding, the defaults and the rules for changing them. Pure, in
 * memory only, writes nothing. Quick start's defaults are defined here once; feature 3's generator reads this object.
 */

export type Goal = "build-muscle" | "get-stronger" | "stay-fit" | "lose-fat";
export type Experience = "just-starting" | "some-experience" | "experienced";
export type Equipment = "full-gym" | "home-barbell" | "dumbbells" | "bodyweight";
export type Split = "Upper/Lower" | "Full body A/B" | "Push/Pull/Legs";

export const GOAL_LABELS: Record<Goal, string> = {
  "build-muscle": "Build muscle",
  "get-stronger": "Get stronger",
  "stay-fit": "Stay fit and healthy",
  "lose-fat": "Lose fat",
};
export const EXPERIENCE_LABELS: Record<Experience, string> = {
  "just-starting": "Just starting",
  "some-experience": "Some experience",
  experienced: "Experienced",
};
export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  "full-gym": "Full gym",
  "home-barbell": "Home gym with a barbell",
  dumbbells: "Dumbbells only",
  "bodyweight": "Bodyweight only",
};

export const MIN_DAYS = 2;
export const MAX_DAYS = 6;

export interface QuestionsDraft {
  goal: Goal;
  experience: Experience;
  /** Ticked weekdays, ascending, Monday = 0 (the routine days' bit numbering). The count is derived, never stored. */
  days: readonly number[];
  /** Ticked options in toggle order. May be empty; an empty set counts as Full gym (feature 3 applies that). */
  equipment: readonly Equipment[];
  units: Unit;
}

/** Default days for each count of 2 to 6, Monday = 0. */
const DEFAULT_DAYS: Record<number, readonly number[]> = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
};

/** The Quick start defaults. */
export function defaultDraft(): QuestionsDraft {
  return { goal: "stay-fit", experience: "just-starting", days: DEFAULT_DAYS[3], equipment: ["full-gym"], units: "kg" };
}

export function setGoal(d: QuestionsDraft, goal: Goal): QuestionsDraft {
  return { ...d, goal };
}

export function setExperience(d: QuestionsDraft, experience: Experience): QuestionsDraft {
  return { ...d, experience };
}

export function setUnits(d: QuestionsDraft, units: Unit): QuestionsDraft {
  return { ...d, units };
}

/** Ticks or unticks one equipment option. May end empty. */
export function toggleEquipment(d: QuestionsDraft, option: Equipment): QuestionsDraft {
  const equipment = d.equipment.includes(option) ? d.equipment.filter((e) => e !== option) : [...d.equipment, option];
  return { ...d, equipment };
}

/** Replaces the days with the default days for `n` (clamped to 2 to 6). */
export function setScheduleCount(d: QuestionsDraft, n: number): QuestionsDraft {
  if (!Number.isFinite(n)) return d;
  const count = Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round(n)));
  return { ...d, days: DEFAULT_DAYS[count] };
}

/** Ticks or unticks a weekday (0 = Monday). Returns the same draft when that would leave fewer than 2 or more than 6. */
export function toggleScheduleDay(d: QuestionsDraft, day: number): QuestionsDraft {
  const has = d.days.includes(day);
  const next = has ? d.days.filter((x) => x !== day) : [...d.days, day].sort((a, b) => a - b);
  if (next.length < MIN_DAYS || next.length > MAX_DAYS) return d;
  return { ...d, days: next };
}

export function scheduleCount(d: QuestionsDraft): number {
  return d.days.length;
}

export function splitFor(days: number): Split {
  if (days === 3) return "Full body A/B";
  return days >= 5 ? "Push/Pull/Legs" : "Upper/Lower";
}

export function scheduleHint(days: number): string {
  return `${days} days a week suits a ${splitFor(days)} split.`;
}
