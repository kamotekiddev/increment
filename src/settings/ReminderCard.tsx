import { useEffect, useRef, useState } from "react";
import { AppState, Linking, Pressable, View } from "react-native";

import { SettingsSwitch, Text } from "@/components";
import {
  isPermissionGranted,
  notificationsOffNote,
  requestForReminders,
} from "@/notifications";
import { router } from "expo-router";

import { NO_DAYS_LINK, NO_DAYS_TEXT, refreshReminders, remindersDaysNote, remindersNote } from "@/reminders";
import { useLockedRoutineIds } from "@/routines/lockedRoutines";
import { useRoutines } from "@/routines/routineQueries";
import { fontFamily, fontSize, lineHeight, minTouch, opacity, spacing, useColors } from "@/theme";

import { formatReminderTime } from "./reminderTime";
import { ReminderTimeSheet } from "./ReminderTimeSheet";
import { SettingsRow, SettingsSection } from "./SettingsSection";
import { useReminderTime, useRemindersOn } from "./useReminderSettings";

const NO_LOCKED: ReadonlySet<number> = new Set();

/**
 * The Reminders card of Settings: the Training day reminders switch and, while it is on, the Time row
 * (opens the Reminder time sheet) and the days note, always shown. The switch turns on only once notifications are allowed.
 */
export function ReminderCard() {
  const colors = useColors();
  const { remindersOn, setRemindersOn } = useRemindersOn();
  const { reminderTimeMin, setReminderTime } = useReminderTime();
  const routines = useRoutines();
  const lockedIds = useLockedRoutineIds(routines);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Screen state only: the last read of the OS permission, and whether the switch was just refused.
  const [granted, setGranted] = useState<boolean | null>(null);
  const [askedDenied, setAskedDenied] = useState(false);

  const wasBlocked = useRef(false);

  // Reads the permission on open and on every return to the foreground. Once it flips to allowed,
  // reminders schedule again without touching the switch.
  useEffect(() => {
    let live = true;
    const read = () => {
      void isPermissionGranted().then((now) => {
        if (!live) return;
        if (now && wasBlocked.current) void refreshReminders();
        wasBlocked.current = !now;
        setGranted(now);
      });
    };
    read();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") read();
    });
    return () => {
      live = false;
      sub.remove();
    };
  }, []);

  const onToggle = async (on: boolean) => {
    if (on && !(await requestForReminders())) {
      wasBlocked.current = true;
      setGranted(false);
      setAskedDenied(true);
      return;
    }
    if (on) {
      wasBlocked.current = false;
      setGranted(true);
    }
    setAskedDenied(false);
    setRemindersOn(on);
    void refreshReminders();
  };

  const offNote = notificationsOffNote({ remindersOn, granted, askedDenied });

  const days = remindersDaysNote(routines ?? [], lockedIds ?? NO_LOCKED);

  const mutedNote = { marginHorizontal: 2, fontSize: fontSize.caption, lineHeight: lineHeight.detail } as const;
  const note = offNote ? (
    <View style={{ marginTop: spacing.sm }}>
      <Text variant="caption" tone="muted" style={mutedNote}>
        Notifications are off for Increment.
      </Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Turn on in phone settings"
        onPress={() => void Linking.openSettings()}
        style={({ pressed }) => ({ minHeight: minTouch, justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
      >
        <Text style={[mutedNote, { fontFamily: fontFamily.semibold, color: colors.accent }]}>Turn on in phone settings</Text>
      </Pressable>
    </View>
  ) : days === null ? (
    <View style={{ marginTop: spacing.sm }}>
      <Text variant="caption" tone="muted" style={mutedNote}>
        {NO_DAYS_TEXT}
      </Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={NO_DAYS_LINK}
        onPress={() => router.navigate("/routines")}
        style={({ pressed }) => ({ minHeight: minTouch, justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
      >
        <Text style={[mutedNote, { fontFamily: fontFamily.semibold, color: colors.accent }]}>{NO_DAYS_LINK}</Text>
      </Pressable>
    </View>
  ) : (
    remindersNote(days)
  );

  return (
    <>
      <SettingsSection title="Reminders" note={note}>
        <SettingsRow label="Training day reminders">
          <SettingsSwitch accessibilityLabel="Training day reminders" value={remindersOn} onValueChange={onToggle} />
        </SettingsRow>
        {/* The canvas hides the time while notifications are off: there is nothing for it to ring. */}
        {offNote ? null : (
          <SettingsRow label="Time" chevron accessibilityLabel={`Time ${formatReminderTime(reminderTimeMin)}`} onPress={() => setSheetOpen(true)}>
            <Text tone="muted" style={{ fontSize: fontSize.label }}>
              {formatReminderTime(reminderTimeMin)}
            </Text>
          </SettingsRow>
        )}
      </SettingsSection>
      <ReminderTimeSheet
        visible={sheetOpen}
        minutes={reminderTimeMin}
        onDismiss={() => setSheetOpen(false)}
        onSave={(minutes) => {
          setSheetOpen(false);
          setReminderTime(minutes);
          void refreshReminders();
        }}
      />
    </>
  );
}
