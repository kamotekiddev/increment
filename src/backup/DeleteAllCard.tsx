import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, View } from "react-native";

import { haptic } from "@/haptics";
import { BottomSheet, Button, Input, PromptHeader, Text } from "@/components";
import { db } from "@/db/client";
import { clearStaleExports } from "@/export/reportFile";
import { routines } from "@/db/schema";
import { refreshReminders } from "@/reminders";
import { reminderStore, SettingsRow, SettingsSection, unitStore, workoutStore } from "@/settings";
import { fontFamily, fontSize, lineHeight, opacity, radius, size, spacing, useColors } from "@/theme";

import type { YourDataStats } from "./backupQueries";
import { deleteAllData, deleteConfirmed, deleteSheetBackupShortcut } from "./deleteAllData";
import { hasWorkoutInProgress } from "./restoreBackup";

interface Props {
  isPro: boolean;
  stats: YourDataStats;
  /** Starts the Backup flow (Backup ready), which returns to Your data when closed. */
  onCreateBackup: () => void;
  /** Called after a successful delete so Your data reads its numbers again. */
  onDeleted: () => void;
}

/**
 * The red Delete all data link on Your data and its confirm sheet. Free for everyone. With a Workout in progress it
 * only says to finish or discard it (checked before any typing). The sheet shows the counts, the Pro-only
 * "Create a backup first" row, the DELETE field and the red Delete everything button.
 */
export function DeleteAllCard({ isPro, stats, onCreateBackup, onDeleted }: Props) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [routineCount, setRoutineCount] = useState(0);
  const [deleted, setDeleted] = useState(false);

  // The "deleted" note is only true until the lifter leaves and comes back (a Restore or a new workout makes it stale).
  useFocusEffect(useCallback(() => setDeleted(false), []));

  function onOpen() {
    if (hasWorkoutInProgress(db)) {
      Alert.alert("Workout in progress", "Finish or discard your workout first.");
      return;
    }
    setRoutineCount(db.select({ id: routines.id }).from(routines).all().length);
    setTyped("");
    setDeleted(false);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setTyped("");
  }

  function onBackupFirst() {
    close();
    onCreateBackup();
  }

  function onDelete() {
    if (!deleteConfirmed(typed)) return;
    try {
      const result = deleteAllData(db);
      if (result === "workout-in-progress") {
        close();
        Alert.alert("Workout in progress", "Finish or discard your workout first.");
        return;
      }
    } catch {
      Alert.alert("Couldn’t delete your data", "Nothing was deleted. Try again in a moment.");
      return;
    }
    haptic("deleteEverythingConfirmed");
    // The delete is committed. Whatever the refresh does, the sheet closes and the state says it was deleted.
    try {
      // The settings stores cache the old row; reload them so the defaults show and are never written back over it.
      unitStore.getState().load();
      workoutStore.getState().load();
      reminderStore.getState().load();
      void refreshReminders().catch(() => {}); // reminders are now off, so this cancels every planned one
      clearStaleExports(); // an exported CSV or PDF still in the cache holds the history that was just deleted
    } catch {
      // Stale stores fix themselves on the next load; the data is gone either way.
    } finally {
      close();
      setDeleted(true);
      try {
        onDeleted();
      } catch {
        // Your data reads its numbers again on the next focus.
      }
    }
  }

  const counts: [number, string][] = [
    [stats.workouts, "workouts"],
    [stats.sets, "sets"],
    [routineCount, "routines"],
    [stats.records, "records"],
  ];

  return (
    <>
      {deleted ? (
        <Text tone="muted" style={{ textAlign: "center", fontSize: fontSize.small }}>
          All your data was deleted.
        </Text>
      ) : null}
      <SettingsSection>
        <SettingsRow danger label="Delete all data" onPress={onOpen} />
      </SettingsSection>
      <BottomSheet visible={open} onDismiss={close}>
        <PromptHeader
          title="Delete all your data?"
          body={`This removes ${counts.map(([n, label]) => `${n} ${label}`).join(", ")}, your custom exercises and resets your settings. It can’t be undone. Your Pro purchase isn’t affected.`}
        />
        {deleteSheetBackupShortcut(isPro) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create a backup first"
            onPress={onBackupFirst}
            hitSlop={spacing.sm}
            style={({ pressed }) => ({ alignSelf: "flex-start", opacity: pressed ? opacity.pressed : 1 })}
          >
            <Text style={{ fontSize: fontSize.body, lineHeight: lineHeight.body, fontFamily: fontFamily.semibold, color: colors.accent }}>Create a backup first</Text>
          </Pressable>
        ) : null}
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.small, fontFamily: fontFamily.semibold }}>
            Type DELETE to confirm
          </Text>
          <Input
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
            accessibilityLabel="Type DELETE to confirm"
            style={{ minHeight: size.buttonLarge, backgroundColor: colors.card, borderRadius: radius.button, borderWidth: 1, borderColor: colors.line, fontFamily: fontFamily.semibold, fontSize: fontSize.lead, letterSpacing: 0.6 }}
          />
        </View>
        <Button label="Delete everything" variant="danger" large disabled={!deleteConfirmed(typed)} onPress={onDelete} />
        <Button label="Cancel" variant="text" stretch onPress={close} />
      </BottomSheet>
    </>
  );
}
