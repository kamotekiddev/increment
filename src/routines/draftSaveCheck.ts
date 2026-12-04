import { isBlockedByWorkout } from "@/workout/routineLock";

import { canCreateRoutine, isRoutineLocked } from "./routineLimit";
import { validateRoutineName, type RoutineNameRef, type RoutineNameResult } from "./routineName";

export type DraftSaveCheck =
  | { ok: true; name: string }
  | { ok: false; reason: "name"; name: Extract<RoutineNameResult, { ok: false }>["reason"] }
  | { ok: false; reason: "limit" | "workout" | "locked" };

/**
 * Pure: whether a draft may be written right now, from what is true at this moment (read fresh by the caller):
 * the saved routines, Pro, and the workout in progress. An edit is refused when its routine is Locked or its workout
 * is running; a new routine when the free limit is reached; either when the name is not valid.
 */
export function checkDraftSave(
  draft: { routineId: number | null; name: string },
  existing: readonly RoutineNameRef[],
  isPro: boolean,
  inProgress: { routineId: number | null } | null,
): DraftSaveCheck {
  if (draft.routineId === null) {
    if (!canCreateRoutine(existing.length, isPro)) return { ok: false, reason: "limit" };
  } else {
    if (isBlockedByWorkout(inProgress, draft.routineId)) return { ok: false, reason: "workout" };
    if (isRoutineLocked(draft.routineId, existing.map((r) => r.id), isPro)) return { ok: false, reason: "locked" };
  }
  const named = validateRoutineName(draft.name, existing, draft.routineId ?? undefined);
  return named.ok ? { ok: true, name: named.name } : { ok: false, reason: "name", name: named.reason };
}
