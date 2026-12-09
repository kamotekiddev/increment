import { Appearance as NativeAppearance } from "react-native";
import { useStore } from "zustand";

import { db } from "@/db/client";
import { nativeOverride, type Appearance } from "@/theme/appearance";
import { appearanceState } from "@/theme/appearanceState";

import { createAppearanceStore } from "./appearanceStore";

export const appearanceStore = createAppearanceStore(db, (appearance) => {
  NativeAppearance.setColorScheme(nativeOverride(appearance));
});

// Every change (the load at startup and each pick) is mirrored to the palette hook's state.
appearanceStore.subscribe((s) => appearanceState.setState({ appearance: s.appearance }));

let appearanceLoad: { error: Error | null } | null = null;

/**
 * Reads the saved Appearance into the store, once per app process. Call it once the migrations have run and before
 * any screen renders, so the first frame is already in the right theme. Returns the error if the read failed.
 */
export function loadAppearanceOnce(): Error | null {
  if (!appearanceLoad) {
    try {
      appearanceStore.getState().load();
      appearanceLoad = { error: null };
    } catch (e) {
      appearanceLoad = { error: e instanceof Error ? e : new Error(String(e)) };
    }
  }
  return appearanceLoad.error;
}

/** The lifter's Appearance and a setter. Screens re-render when it changes. */
export function useAppearance(): { appearance: Appearance; setAppearance: (appearance: Appearance) => void } {
  const appearance = useStore(appearanceStore, (s) => s.appearance);
  const setAppearance = useStore(appearanceStore, (s) => s.setAppearance);
  return { appearance, setAppearance };
}
