import { REFUSAL_MESSAGES, type BackupRefusalReason } from "./backupFile";

/** Why a restore stopped before the preview. */
export type RestoreRefusal = "workout_in_progress" | "unreadable" | "unopenable" | BackupRefusalReason;

export interface RestoreNotice {
  title: string;
  body: string;
  /** A phrase in `body` set in bold. */
  emphasis?: string;
  /** The main button: `pick` opens the file picker again, `workout` opens the Workout in progress, `dismiss` closes the sheet. */
  primary: { label: string; action: "pick" | "workout" | "dismiss" };
  /** The text link under it (closes the sheet); none when the main button already closes it. */
  secondary?: string;
}

const CANT_RESTORE_FILE = "Can’t restore this file";
const CHOOSE_ANOTHER = { label: "Choose another file", action: "pick" } as const;

/**
 * The sheet that tells a lifter why a restore stopped, as the canvas draws it. A newer backup would offer "Update app" on
 * the canvas; there is no store link to open yet, so it closes with OK instead.
 */
export function restoreNotice(refusal: RestoreRefusal): RestoreNotice {
  switch (refusal) {
    case "workout_in_progress":
      return {
        title: "Finish your workout first",
        body: "A workout is in progress. Finish or discard it, then restore the backup.",
        primary: { label: "Go to workout", action: "workout" },
        secondary: "Not now",
      };
    case "newer_version":
      return {
        title: "Update Increment first",
        body: "This backup was made with a newer version of Increment. Update the app, then restore it.",
        primary: { label: "OK", action: "dismiss" },
      };
    case "not_backup":
      return {
        title: CANT_RESTORE_FILE,
        body: "This file isn’t an Increment backup. Backups end in .increment.",
        emphasis: ".increment",
        primary: CHOOSE_ANOTHER,
        secondary: "Cancel",
      };
    case "unreadable":
      return { title: CANT_RESTORE_FILE, body: "This file couldn’t be read.", primary: CHOOSE_ANOTHER, secondary: "Cancel" };
    case "unopenable":
      return { title: CANT_RESTORE_FILE, body: "This file couldn’t be opened.", primary: CHOOSE_ANOTHER, secondary: "Cancel" };
    default:
      return { title: CANT_RESTORE_FILE, body: REFUSAL_MESSAGES[refusal], primary: CHOOSE_ANOTHER, secondary: "Cancel" };
  }
}
