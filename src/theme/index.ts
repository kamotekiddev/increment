import { useColorScheme } from "react-native";
import { useStore } from "zustand";

import { resolveScheme } from "./appearance";
import { appearanceState } from "./appearanceState";
import { darkColors, lightColors, type Colors } from "./tokens";

export * from "./tokens";
export * from "./appearance";
export { appearanceState } from "./appearanceState";

/**
 * The palette for the theme the app is in: the lifter's Appearance, and for System the phone's own theme
 * (`userInterfaceStyle` is `automatic` in app.json). Reading either re-renders the caller when it changes.
 */
export function useColors(): Colors {
  const appearance = useStore(appearanceState, (s) => s.appearance);
  const phone = useColorScheme();
  return resolveScheme(appearance, phone) === "dark" ? darkColors : lightColors;
}
export * from "./largeText";
