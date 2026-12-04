import { daysLabel } from "@/routines/routineDays";

export interface ChooserRoutine {
  id: number;
  name: string;
  days: number;
  exerciseCount: number;
}

export type ChooserState =
  /** Can take the exercise. */
  | "open"
  /** The exercise is in it already (one row per exercise per routine). */
  | "added"
  /** Needs Pro (past the free three after a refund). */
  | "locked"
  /** Its workout is in progress, so it can't be edited. */
  | "workout";

export interface ChooserRow {
  id: number;
  name: string;
  /** "Mon · Thu · 3 exercises" */
  detail: string;
  state: ChooserState;
}

/** Pure: the routines the "Add to routine" sheet lists, with why one can't be picked. A locked routine reads as locked before anything else. */
export function chooserRows(
  routines: readonly ChooserRoutine[],
  { lockedIds, containing, workoutRoutineId }: { lockedIds: ReadonlySet<number>; containing: ReadonlySet<number>; workoutRoutineId: number | null },
): ChooserRow[] {
  return routines.map((r) => {
    const count = `${r.exerciseCount} ${r.exerciseCount === 1 ? "exercise" : "exercises"}`;
    const state: ChooserState = lockedIds.has(r.id) ? "locked" : r.id === workoutRoutineId ? "workout" : containing.has(r.id) ? "added" : "open";
    return { id: r.id, name: r.name, detail: `${daysLabel(r.days)} · ${count}`, state };
  });
}

const STATE_NOTE: Record<ChooserState, string> = { open: "", added: "Added", locked: "Locked", workout: "Workout in progress" };

/** Pure: the right-hand word of a row ("Added", "Locked", "Workout in progress"), empty when it can take the exercise. */
export function chooserNote(state: ChooserState): string {
  return STATE_NOTE[state];
}

/** Pure: the sheet's spoken row label. */
export function chooserLabel(row: ChooserRow): string {
  return [row.name, row.detail, chooserNote(row.state)].filter(Boolean).join(", ");
}
