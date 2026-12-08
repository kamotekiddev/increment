/** Pure: Pro sees Save exercise; everyone else sees Unlock Pro in its place. */
export function saveButtonKind(isPro: boolean): "save" | "unlock" {
  return isPro ? "save" : "unlock";
}

/** Pure: the line above Unlock Pro on the free forms; Pro lifters see none. */
export function customExercisePaywallLine(isPro: boolean): string | null {
  return isPro ? null : "Custom exercises are part of Pro.";
}
