/**
 * Brings the scheduled reminders in line with the settings, the Routines and today's Workouts: cancels
 * every `reminder-` notification, then (when the setting is on and permission is granted) schedules the
 * next 4 weeks. Serialised and guarded: it never rejects, so a failure never breaks the caller.
 *
 * This file imports nothing from the app, so the Routine, Workout and Library queries can call it without an import
 * cycle. The work itself lives in `runRefresh.ts`, which the root layout registers at startup; until then a call does nothing.
 */
let runner: () => Promise<void> = () => Promise.resolve();

export function setReminderRunner(fn: () => Promise<void>): void {
  runner = fn;
}

/** Calls queue behind each other, so two refreshes never interleave. Each one reads the latest state when its turn comes. */
let queue: Promise<void> = Promise.resolve();

export function refreshReminders(): Promise<void> {
  const run = () => runner();
  queue = queue.then(run, run);
  return queue;
}
