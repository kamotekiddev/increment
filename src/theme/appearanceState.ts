import { createStore } from "zustand/vanilla";

import type { Appearance } from "./appearance";

/**
 * The lifter's Appearance as the palette hook reads it. Kept here, with no database import, so the theme layer
 * stays light; the Settings store (`src/settings/useAppearance.ts`) loads, saves and mirrors into it.
 */
export const appearanceState = createStore<{ appearance: Appearance }>(() => ({ appearance: "system" }));
