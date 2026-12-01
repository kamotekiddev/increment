import { createHaptics } from "./haptics";
import { expoHapticsAdapter } from "./expoHapticsAdapter";

export type { HapticMoment } from "./haptics";

/** Report a moment: `haptic("setToggled")`. Fire and forget. */
export const haptic = createHaptics(expoHapticsAdapter);
