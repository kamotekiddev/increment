import { createStore } from "zustand/vanilla";

import type { SelectInsertDb } from "@/db/client";
import type { Appearance } from "@/theme/appearance";

import { readAppearance, writeAppearance } from "./appearanceSetting";

export interface AppearanceState {
  appearance: Appearance;
  /** Reads the saved choice and applies it to the native theme. Call once the migrations have run. */
  load: () => void;
  /** Saves the choice, applies it to the native theme, and updates every screen that reads it. */
  setAppearance: (appearance: Appearance) => void;
}

/**
 * The Appearance as shared state, backed by the `settings` table. System until `load` runs.
 * `apply` tells the phone's UI layer (status bar, keyboard, system alerts) which theme to use; it runs before the
 * state changes, so a screen that re-renders on the change already reads the new native theme.
 */
export function createAppearanceStore(db: SelectInsertDb, apply: (appearance: Appearance) => void) {
  return createStore<AppearanceState>((set) => ({
    appearance: "system",
    load: () => {
      const appearance = readAppearance(db);
      apply(appearance);
      set({ appearance });
    },
    setAppearance: (appearance) => {
      writeAppearance(db, appearance);
      apply(appearance);
      set({ appearance });
    },
  }));
}
