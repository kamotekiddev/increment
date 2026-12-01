import { useWindowDimensions } from "react-native";

import { largeTextScale } from "./tokens";

/** True when the system text size is large enough that side-by-side groups should stack. */
export function isLargeText(fontScale: number): boolean {
  return fontScale >= largeTextScale;
}

/** Reads the system text size. Text keeps scaling; this only decides layout. */
export function useLargeText(): boolean {
  return isLargeText(useWindowDimensions().fontScale);
}
