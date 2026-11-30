import { and, eq, isNotNull } from "drizzle-orm";

import type { Db, SelectInsertDb } from "@/db/client";
import { exercises, userSettings } from "@/db/schema";
import { defaultRule } from "@/engine";
import { insertRoutine, insertRoutineExercise } from "@/routines/routineInsert";
import { writeUnit } from "@/settings/unitSetting";
import type { Unit } from "@/units";

import type { Plan } from "./planGenerator";

/** The one onboarding module: whether onboarding is done and how it finishes. Nothing is written before a finish call. */

const ROW_ID = 1;

export type StartRoute = "welcome" | "tabs";

/** Pure: Welcome until onboarding is done, then the tabs. */
export function startRoute(onboarded: boolean): StartRoute {
  return onboarded ? "tabs" : "welcome";
}

/** Whether onboarding is done. A pure read: never creates the settings row. */
export function isOnboarded(q: Pick<Db, "select">): boolean {
  return q.select({ onboarded: userSettings.onboarded }).from(userSettings).get()?.onboarded ?? false;
}

function markOnboarded(q: SelectInsertDb): void {
  q.insert(userSettings)
    .values({ id: ROW_ID, onboarded: true })
    .onConflictDoUpdate({ target: userSettings.id, set: { onboarded: true } })
    .run();
}

/** Sets the flag only (Restore from Welcome, Welcome back's Done). */
export function finishOnboarding(db: Db): void {
  markOnboarded(db);
}

/**
 * Creates the plan's routines (none for an empty plan), saves the unit and sets the flag in one all-or-nothing transaction. Any failure
 * (a library exercise missing, a write error) rolls everything back and rethrows. Does nothing once onboarded.
 */
export function finishWithPlan(db: Db, plan: Plan, unit: Unit): void {
  db.transaction((tx) => {
    // Onboarding finishes once: a repeat (a double tap, a retry after a later step failed) must never add the plan again.
    if (isOnboarded(tx)) return;
    for (const routine of plan) {
      const routineId = insertRoutine(tx, routine.name, routine.days);
      for (const name of routine.exercises) {
        const found = tx
          .select({ id: exercises.id, loadType: exercises.loadType })
          .from(exercises)
          .where(and(eq(exercises.name, name), eq(exercises.isCustom, false), isNotNull(exercises.slug)))
          .get();
        if (!found) throw new Error(`Plan exercise "${name}" is not in the library.`);
        insertRoutineExercise(tx, routineId, found.id, { ...routine.setup }, {}, defaultRule(found.loadType));
      }
    }
    writeUnit(tx, unit);
    markOnboarded(tx);
  });
}

/** Pure: the days (bitmask, Monday = bit 0) the Reminders step will remind for. 0 means the plan has no routine days, so the step is skipped. */
export function remindersStepDays(plan: Plan): number {
  return plan.reduce((all, routine) => all | routine.days, 0);
}

/** What Turn on reminders needs from outside: the notification permission, the Settings reminder setters and the scheduler. */
export interface ReminderEffects {
  /** Asks the phone's notification permission (once; a denial is never asked again). Resolves to whether reminders may switch on. */
  requestPermission: () => Promise<boolean>;
  /** The shared Settings reminder store, so Settings shows the same setting at once. */
  reminderStore: { getState: () => {
      remindersOn: boolean;
      reminderTimeMin: number;
      setRemindersOn: (on: boolean) => void;
      setReminderTime: (minutes: number) => void;
    };
  };
  /** Reschedules the reminders. Fire and forget. */
  refreshReminders: () => void;
}

/**
 * Turn on reminders: asks the permission, and only when it is granted switches the Settings reminder on at `minutes` and schedules
 * once. A denial (or any failure) writes nothing and resolves false; it never throws. The two settings are separate writes, so a
 * failure after the first puts the old values back.
 */
export async function turnOnReminders(effects: ReminderEffects, minutes: number): Promise<boolean> {
  let undo: (() => void) | null = null;
  try {
    if (!(await effects.requestPermission())) return false;
    const settings = effects.reminderStore.getState();
    const { remindersOn, reminderTimeMin } = settings;
    undo = () => {
      settings.setRemindersOn(remindersOn);
      settings.setReminderTime(reminderTimeMin);
    };
    settings.setReminderTime(minutes);
    settings.setRemindersOn(true);
    effects.refreshReminders();
    return true;
  } catch {
    try {
      undo?.();
    } catch {
      // Nothing more can be done; the lifter can set reminders in Settings.
    }
    return false;
  }
}
