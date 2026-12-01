/** The four strengths the phone can give. */
export type Strength = "light" | "success" | "selection" | "warning";

/** Every moment that gets a haptic. Nothing else in the app buzzes. */
export const HAPTIC_MOMENTS = [
  "setToggled",
  "restEnded",
  "finishConfirmed",
  "offerGoUp",
  "offerStay",
  "choiceChanged",
  "discardConfirmed",
  "deleteEverythingConfirmed",
] as const;

export type HapticMoment = (typeof HAPTIC_MOMENTS)[number];

/** The one place a moment becomes a strength. */
const STRENGTH: Record<HapticMoment, Strength> = {
  setToggled: "light",
  restEnded: "success",
  finishConfirmed: "success",
  offerGoUp: "success",
  offerStay: "light",
  choiceChanged: "selection",
  discardConfirmed: "warning",
  deleteEverythingConfirmed: "warning",
};

/** The thin seam over the phone's haptics library (`expoHapticsAdapter.ts`); tests use a fake. */
export interface HapticsAdapter {
  light: () => unknown;
  success: () => unknown;
  selection: () => unknown;
  warning: () => unknown;
}

/**
 * Builds the fire-and-forget reporter. Callers report a moment after the action took effect; this
 * decides the strength. Never throws, never returns a promise, so it can't delay a tap.
 */
export function createHaptics(adapter: HapticsAdapter | undefined): (moment: HapticMoment) => void {
  return (moment) => {
    try {
      const result = adapter?.[STRENGTH[moment]]();
      // Promise.resolve also adopts a non-native thenable, so a rejection never goes unhandled.
      Promise.resolve(result).catch(() => {});
    } catch {
      // A missing motor, a simulator or a failing call is not the lifter's problem.
    }
  };
}
