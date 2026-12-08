import type { ExerciseSetup } from "./routineSetup";

/** Pure: seconds as m:ss, for example 150 gives "2:30". */
export function restLabel(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Pure: a rest in words for a screen reader ("1 minute 30 seconds"). */
export function restSpoken(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return [m > 0 ? unit(m, "minute") : "", s > 0 || m === 0 ? unit(s, "second") : ""].filter(Boolean).join(" ");
}

/** Pure: a Rep range as text, for example "6–8", or "8" when it is one number. */
export function repRangeText({ repMin, repMax }: { repMin: number; repMax: number }): string {
  return repMin === repMax ? `${repMin}` : `${repMin}–${repMax}`;
}

/** Pure: the row text for a routine exercise, for example "4 sets · 6–8 reps · 2:30 rest". */
export function setupSubtitle({ sets, repMin, repMax, restS }: ExerciseSetup): string {
  const setsText = `${sets} ${sets === 1 ? "set" : "sets"}`;
  const repsText = `${repRangeText({ repMin, repMax })} ${repMax === 1 ? "rep" : "reps"}`;
  return `${setsText} · ${repsText} · ${restLabel(restS)} rest`;
}

/** Pure: the spoken name of a routine exercise row, e.g. "Edit Bench press, 4 sets, 6 to 8 reps, 2:30 rest". */
export function exerciseEditLabel(name: string, setup: ExerciseSetup): string {
  return `Edit ${name}, ${setupSubtitle(setup).replace(/ · /g, ", ").replace("–", " to ")}`;
}
