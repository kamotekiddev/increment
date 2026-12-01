import * as Haptics from "expo-haptics";

import type { HapticsAdapter } from "./haptics";

/** The real adapter over expo-haptics (SDK 58). The only file that imports it. */
export const expoHapticsAdapter: HapticsAdapter = {
  light: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  selection: () => Haptics.selectionAsync(),
  warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
};
