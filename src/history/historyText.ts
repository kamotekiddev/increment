import { exerciseCountText } from "@/today/todayText";

import { dateLabel } from "./dateText";

export type SetVerdict = "hit" | "below";

/** `5 workouts`, `1 workout`. */
export function workoutCountText(count: number): string {
  return `${count} ${count === 1 ? "workout" : "workouts"}`;
}

/** `November 2026 · 5 workouts`. */
export function monthHeader(title: string, count: number): string {
  return `${title} · ${workoutCountText(count)}`;
}

/** `3 records`, `1 record`; null when the workout set none. */
export function recordCountText(count: number): string | null {
  if (count <= 0) return null;
  return `${count} ${count === 1 ? "record" : "records"}`;
}

export interface HistoryRowText {
  /** `Thu`, above the day number in the date tile. */
  weekday: string;
  /** `12` */
  day: string;
  recordTag: string | null;
  /** The whole row spoken as one phrase. */
  label: string;
}

/** A History row's tile, record tag and spoken label from its stored `YYYY-MM-DD`. */
export function historyRowText({ date, routineLabel, detail, records }: { date: string; routineLabel: string; detail: string; records: number }): HistoryRowText {
  const full = dateLabel(date);
  const recordTag = recordCountText(records);
  const [weekday, rest] = full.split(", ");
  return {
    weekday,
    day: rest.split(" ")[0],
    recordTag,
    label: [full, routineLabel, detail, recordTag].filter(Boolean).join(", "),
  };
}

/** `Thu, 12 Nov · 48 min · 5 exercises`. */
export function pastDetailText(date: string, duration: string, exercises: number): string {
  return `${date} · ${duration} · ${exerciseCountText(exercises)}`;
}

/** Hit target when the set reaches the Target's reps and (weighted) weight; null when there was no Target. */
export function setVerdict(
  set: { weightKg: number; reps: number },
  target: { weightKg: number; reps: number; loadType: "weighted" | "bodyweight" } | null,
): SetVerdict | null {
  if (!target) return null;
  if (set.reps < target.reps) return "below";
  if (target.loadType === "weighted" && set.weightKg < target.weightKg - 1e-6) return "below";
  return "hit";
}

/** `Set 3, 62.5 × 7, below target`. */
export function setDescription(setNumber: number, text: string, verdict: SetVerdict | null): string {
  return `Set ${setNumber}, ${text}${verdict ? `, ${verdict} target` : ""}`;
}
