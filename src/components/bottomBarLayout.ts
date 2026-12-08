import { spacing } from "@/theme/tokens";

/** The least space under the bar's buttons, in points; a taller gesture inset wins. */
const BOTTOM_MIN = 30;

/** The pinned action bar's padding: 12 top, 16 sides, 30 bottom (or the safe-area inset when taller). */
export function bottomBarPadding(insetBottom: number) {
  return { paddingTop: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: Math.max(insetBottom, BOTTOM_MIN) };
}
