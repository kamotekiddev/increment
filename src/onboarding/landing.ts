/**
 * Where the app lands once onboarding finishes. The root gate opens Today by itself; "I'll build my own routines" asks for
 * Routines instead. The request lives outside any screen because the gate unmounts Your plan the moment the flag flips,
 * and the root layout acts on it after the tabs are mounted.
 */
let routinesRequested = false;

export function requestRoutinesLanding(): void {
  routinesRequested = true;
}

export function cancelRoutinesLanding(): void {
  routinesRequested = false;
}

/** True once per request: the root layout calls this when the gate flips and navigates if it returns true. */
export function takeRoutinesLanding(): boolean {
  const requested = routinesRequested;
  routinesRequested = false;
  return requested;
}
