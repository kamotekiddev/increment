import { useColorScheme } from "react-native";

import { darkColors, lightColors, type Colors } from "./tokens";

export * from "./tokens";

/** The palette for the phone's current appearance (`userInterfaceStyle` is `automatic` in app.json). Reading the scheme re-renders the caller when it changes. */
export function useColors(): Colors {
  return useColorScheme() === "dark" ? darkColors : lightColors;
}
export * from "./largeText";
