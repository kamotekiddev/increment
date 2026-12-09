import type { Appearance } from "@/theme/appearance";

/** The option labels of the Appearance control. */
export const APPEARANCE_OPTIONS: readonly { value: Appearance; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/** The note under the Appearance card for the selected option (the canvas texts). */
export function appearanceNote(appearance: Appearance): string {
  switch (appearance) {
    case "system":
      return "System follows your phone's light or dark setting.";
    case "light":
      return "Always light, whatever your phone is set to.";
    case "dark":
      return "Always dark, whatever your phone is set to.";
  }
}
