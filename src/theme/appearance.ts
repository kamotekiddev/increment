/** The lifter's theme choice (Settings, Appearance). System follows the phone. */
export type Appearance = "system" | "light" | "dark";

export const APPEARANCES: readonly Appearance[] = ["system", "light", "dark"];

/** The theme a screen is drawn in. */
export type Scheme = "light" | "dark";

/** A saved value as an Appearance; anything unreadable (or missing) is System. */
export function parseAppearance(raw: unknown): Appearance {
  return raw === "light" || raw === "dark" || raw === "system" ? raw : "system";
}

/**
 * The theme to draw: Light and Dark ignore the phone; System follows it, and a phone that reports no theme gets light.
 * `phone` is what React Native's `useColorScheme()` returns, which is the phone's own theme while no override is set.
 */
export function resolveScheme(appearance: Appearance, phone: string | null | undefined): Scheme {
  if (appearance === "light" || appearance === "dark") return appearance;
  return phone === "dark" ? "dark" : "light";
}

/** What to tell React Native's `Appearance.setColorScheme` so the status bar, keyboard and system alerts follow the choice. `auto` removes the override. */
export function nativeOverride(appearance: Appearance): "light" | "dark" | "auto" {
  return appearance === "system" ? "auto" : appearance;
}
