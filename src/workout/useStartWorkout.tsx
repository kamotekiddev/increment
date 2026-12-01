import { router } from "expo-router";
import { useRef, useState } from "react";

import { haptic } from "@/haptics";
import { PAYWALL_PATH } from "@/pro/proRoutes";
import { loadLockedRoutineIds } from "@/routines/lockedRoutines";
import { useUnit } from "@/settings";

import { findInProgressWorkout } from "./inProgressQueries";
import { ResumeOrDiscardSheet } from "./ResumeOrDiscardSheet";
import { runExclusive } from "./runExclusive";
import { startDecision } from "./startDecision";
import { discardAndStartWorkout, startWorkout } from "./workoutQueries";

/** Opens the live workout screen for a Workout id (no-op when the id is null). */
export function openWorkout(workoutId: number | null) {
  if (workoutId !== null) router.push({ pathname: "/workout/[id]", params: { id: String(workoutId) } });
}

/**
 * The shared Start rule: starts the Routine and opens the live workout, or asks Resume or Discard
 * when a Workout is already in progress. Render `sheet` once in the screen.
 */
export function useStartWorkout() {
  const [prompt, setPrompt] = useState<{
    workoutId: number;
    runningName: string | null;
    routineId: number;
    startingName: string;
  } | null>(null);
  const { unit } = useUnit();

  const starting = useRef(false);

  /** A second tap while the first is still reading does nothing; a failed read starts nothing (the lifter can tap again). */
  function start(routineId: number, routineName: string): Promise<void> {
    return runExclusive(
      starting,
      async () => {
        // Read now, not at render: a refund can land between render and tap and lock this routine.
        if ((await loadLockedRoutineIds()).has(routineId)) {
          router.push(PAYWALL_PATH);
          return;
        }
        const decision = startDecision(findInProgressWorkout());
        if (decision.kind === "start") openWorkout(startWorkout(routineId, unit));
        else setPrompt({ workoutId: decision.workoutId, runningName: decision.routineName, routineId, startingName: routineName });
      },
      (error) => console.warn("Could not start the workout", error),
    );
  }

  const sheet = (
    <ResumeOrDiscardSheet
      visible={prompt !== null}
      runningName={prompt?.runningName ?? null}
      startingName={prompt?.startingName ?? ""}
      onResume={() => {
        if (!prompt) return;
        setPrompt(null);
        openWorkout(prompt.workoutId);
      }}
      onDiscardAndStart={() => {
        if (!prompt) return;
        setPrompt(null);
        const id = discardAndStartWorkout(prompt.workoutId, prompt.routineId, unit);
        haptic("discardConfirmed");
        openWorkout(id);
      }}
      onDismiss={() => setPrompt(null)}
    />
  );

  return { start, sheet };
}
