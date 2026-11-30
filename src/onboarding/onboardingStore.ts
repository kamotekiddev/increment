import { createStore } from "zustand/vanilla";

import type { Db } from "@/db/client";

import type { Unit } from "@/units";

import type { Plan } from "./planGenerator";
import { finishOnboarding, finishWithPlan, isOnboarded, remindersStepDays, turnOnReminders, type ReminderEffects } from "./onboarding";

export interface OnboardingState {
  onboarded: boolean;
  /** Reads the flag from the database. Call once the migrations have run. Writes nothing. */
  load: () => void;
  /** Sets the flag only (Restore from Welcome) and updates every screen that reads it. */
  finish: () => void;
  /** Start training: creates the plan, saves the unit and the flag in one transaction, then reloads the unit store, refreshes reminders and updates every screen. Rethrows on failure and changes nothing. */
  finishWithPlan: (plan: Plan, unit: Unit) => void;
  /**
   * The days (bitmask) the Reminders step shows, or 0 when it is closed. Set by Start training when the plan has routine days;
   * in memory only, so a killed app reopens on Today. The root layout keeps the step open while this is not 0.
   */
  remindersStepDays: number;
  /** Turn on reminders: asks the permission, switches the Settings reminder on at `minutes` when allowed, then closes the step. Never throws. Resolves to whether reminders are on. */
  turnOnReminders: (minutes: number) => Promise<boolean>;
  /** Not now (and the step's Back): closes the step and writes nothing. */
  closeRemindersStep: () => void;
}

/** What finishing Quick start must update beyond the flag: the cached unit and the notification schedule. */
export interface OnboardingEffects extends Pick<ReminderEffects, "requestPermission" | "reminderStore"> {
  /** The shared unit store (`unitStore`), whose cached unit the saved choice replaces. */
  unitStore: { getState: () => { load: () => void } };
  /** Reschedules the reminders for the new routines. Fire and forget. */
  refreshReminders: () => void;
}

/** Whether onboarding is done, as shared state the root layout's gate follows. False until `load` runs. */
export function createOnboardingStore(db: Db, effects: OnboardingEffects) {
  return createStore<OnboardingState>((set, get) => ({
    onboarded: false,
    remindersStepDays: 0,
    load: () => set({ onboarded: isOnboarded(db) }),
    finish: () => {
      finishOnboarding(db);
      set({ onboarded: true });
    },
    finishWithPlan: (plan, unit) => {
      // A repeat (Back, a double tap) writes nothing and must not reopen the step the lifter already closed.
      const first = !isOnboarded(db);
      finishWithPlan(db, plan, unit);
      // The plan is committed. Nothing after this may report a failure, or a retry would look like a fresh start.
      try {
        // The unit store cached kg at startup; reload it so the first workout shows the chosen unit.
        effects.unitStore.getState().load();
        effects.refreshReminders();
      } catch {
        // Reminders are off by default and the unit reloads on the next launch; the lifter is onboarded either way.
      }
      set({ onboarded: true, remindersStepDays: first ? remindersStepDays(plan) : get().remindersStepDays });
    },
    turnOnReminders: async (minutes) => {
      const on = await turnOnReminders({ ...effects }, minutes);
      set({ remindersStepDays: 0 });
      return on;
    },
    closeRemindersStep: () => set({ remindersStepDays: 0 }),
  }));
}
