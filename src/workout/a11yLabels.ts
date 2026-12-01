import { repsText } from "./repsText";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * The spoken name of a set's done check: "Set 2, current, 60 kg, 8 reps, done". Empty fields are left out.
 * `weightText` is what the weight field shows, in `unit`; null for a bodyweight set.
 */
export function setRowLabel(row: {
  number: number;
  weightText: string | null;
  unit: string;
  reps: number;
  done: boolean;
  current: boolean;
}): string {
  const weight = row.weightText?.trim();
  return [
    `Set ${row.number}`,
    row.current ? "current" : "",
    weight ? `${weight} ${row.unit}` : "",
    row.reps > 0 ? repsText(row.reps) : "",
    row.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(", ");
}

/** The name of a set's weight or reps field. The weight field also says its unit. */
export function setFieldLabel(number: number, field: "weight" | "reps", unit?: string): string {
  return field === "weight" && unit ? `Set ${number} weight, ${unit}` : `Set ${number} ${field}`;
}

/** The Rest timer's value from its m:ss text: "1 minute 42 seconds left". Read on focus, not announced per tick. */
export function restTimerValue(text: string): string {
  const [m, s] = text.split(":").map(Number);
  const time = [m > 0 ? plural(m, "minute") : "", s > 0 ? plural(s, "second") : ""].filter(Boolean).join(" ");
  return `${time || "0 seconds"} left`;
}

/** The header's elapsed time (m:ss or h:mm:ss) in whole minutes, so the label changes once a minute. */
export function workoutTimeLabel(elapsed: string): string {
  const parts = elapsed.split(":").map(Number);
  const [h, m] = parts.length === 3 ? [parts[0], parts[1]] : [0, parts[0]];
  const time = [h > 0 ? plural(h, "hour") : "", m > 0 ? plural(m, "minute") : ""].filter(Boolean).join(" ");
  return `Workout time, ${time || "less than a minute"}`;
}
