import type { PermissionStatus } from "expo-notifications";

/** Pure decisions about the notification permission. No I/O. */

/** The OS permission status as its string value (what `PermissionStatus` holds), so tests can pass plain strings. */
type PermissionStatusValue = `${PermissionStatus}`;

/**
 * Ask only while the OS will still show its prompt. iOS reports "undetermined" before the first ask and `canAskAgain` false after a
 * denial. Android 13+ reports "denied" with `canAskAgain` true on a fresh install (checked on an API 37 emulator), so that
 * pair also asks; once the user has refused, Android sets `canAskAgain` false and the app stops asking.
 */
export function shouldAskPermission(status: PermissionStatusValue, canAskAgain = false): boolean {
  return status === "undetermined" || (status === "denied" && canAskAgain);
}

/**
 * Whether the Reminders card shows "Notifications are off". `granted` is the last read of the OS
 * permission (null before the first read); `askedDenied` is set when the switch was tapped on and refused.
 */
export function notificationsOffNote(state: { remindersOn: boolean; granted: boolean | null; askedDenied: boolean }): boolean {
  if (state.granted !== false) return false;
  return state.remindersOn || state.askedDenied;
}

/** What turning Training day reminders on does, from the OS permission status. */
export function remindersSwitchDecision(status: PermissionStatusValue, canAskAgain = false): "ask" | "on" | "stay-off" {
  if (shouldAskPermission(status, canAskAgain)) return "ask";
  return status === "granted" ? "on" : "stay-off";
}
