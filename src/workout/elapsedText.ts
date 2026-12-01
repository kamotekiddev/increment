import { workoutTimeLabel } from "./a11yLabels";

/** Time since the workout started, as m:ss, or h:mm:ss from the first hour. Never negative. */
export function elapsedText(startedAt: number, now: number): string {
  const total = Math.max(0, Math.floor((now - startedAt) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** The bar's line: routine name and elapsed time. */
export function barText(routineName: string, startedAt: number, now: number): string {
  return `${routineName} · ${elapsedText(startedAt, now)}`;
}

/**
 * Pure: the bar's spoken label: "Resume workout in progress, Push, Workout time, 12 minutes".
 * Whole minutes only, so the label changes once a minute, not every second like the shown clock.
 */
export function resumeBarLabel(routineName: string, startedAt: number, now: number): string {
  return `Resume workout in progress, ${routineName}, ${workoutTimeLabel(elapsedText(startedAt, now))}`;
}
