import { finishCheck } from "./finishCheck";
import { finishPrompt, type FinishPrompt } from "./workoutPromptText";

export interface NavExercise {
  name: string;
  rows: { done: boolean }[];
  /** The exercise's target as one line ("62.5 kg × 8"), or null when it has none. */
  targetLine: string | null;
}

export type NextControl =
  | { kind: "next"; ready: boolean; kicker: string; name: string; detail: string | null; label: string }
  | { kind: "finish"; ready: boolean; title: string; detail: string; label: string };

export interface LiveNav {
  /** "Exercise 1 of 5". */
  exerciseText: string;
  /** "2 of 3 sets": the sets done in the exercise on screen. */
  setsText: string;
  /** One flag per exercise: filled up to and including the current one. */
  segments: boolean[];
  previousDisabled: boolean;
  /** Spoken label of the Previous button: "Previous exercise: {name}", or plain "Previous exercise" on the first one. */
  previousLabel: string;
  /** The header Finish pill shows before the last exercise; the last one has Finish workout in the bar. */
  showFinishPill: boolean;
  next: NextControl;
}

/** The state of the live workout's header, segments and bottom bar. `current` is the exercise on screen. */
export function liveNav({ exercises, current }: { exercises: NavExercise[]; current: number }): LiveNav {
  const total = exercises.length;
  const here = exercises[current];
  const doneHere = here ? here.rows.filter((r) => r.done).length : 0;
  const base = {
    exerciseText: `Exercise ${current + 1} of ${total}`,
    setsText: `${doneHere} of ${here?.rows.length ?? 0} sets`,
    segments: exercises.map((_, i) => i <= current),
    previousDisabled: current <= 0,
    previousLabel: current > 0 && exercises[current - 1] ? `Previous exercise: ${exercises[current - 1].name}` : "Previous exercise",
    showFinishPill: current < total - 1,
  };
  if (current >= total - 1) {
    const left = exercises.reduce((n, e) => n + e.rows.filter((r) => !r.done).length, 0);
    const detail = left === 0 ? "Every set logged" : `${left} ${left === 1 ? "set" : "sets"} not done`;
    return {
      ...base,
      next: {
        kind: "finish",
        ready: left === 0,
        title: "Finish workout",
        detail,
        label: `Finish workout, ${detail.charAt(0).toLowerCase()}${detail.slice(1)}`,
      },
    };
  }
  const up = exercises[current + 1];
  return {
    ...base,
    next: {
      kind: "next",
      ready: !!here && doneHere === here.rows.length,
      kicker: `Next · ${current + 2} of ${total}`,
      name: up.name,
      detail: up.targetLine,
      label: up.targetLine ? `Next exercise, ${up.name}, ${up.targetLine}` : `Next exercise, ${up.name}`,
    },
  };
}

/** Where Finish goes: a confirmation sheet when sets are left (or Discard when none is done), the summary when everything is logged. */
export function finishRoute(
  rows: { done: boolean }[][],
  names: string[],
): { kind: "sheet"; prompt: FinishPrompt } | { kind: "summary" } {
  const prompt = finishPrompt(finishCheck(rows), names);
  return prompt ? { kind: "sheet", prompt } : { kind: "summary" };
}
