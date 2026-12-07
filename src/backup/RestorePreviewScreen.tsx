import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { BackTitleHeader, BottomBar, Button, Text } from "@/components";
import { db } from "@/db/client";
import { onboardingStore } from "@/onboarding";
import { refreshReminders } from "@/reminders";
import { reminderStore, unitStore, workoutStore } from "@/settings";
import { fontFamily, fontSize, lineHeight, opacity, size, spacing, useColors } from "@/theme";

import { backupCounts } from "./backupFile";
import { fileSizeText, settingsSummary } from "./backupText";
import { FileSummaryCard } from "./FileSummaryCard";
import { MissingLibraryExerciseError, restoreBackup } from "./restoreBackup";
import { usePickedBackup } from "./restoreStore";

const MISSING_LIBRARY_MESSAGE = "This backup uses exercises this version doesn't have. Update the app to restore it.";

/**
 * Restore a backup: what the picked file holds and the warning that restoring replaces the training data on this
 * phone. Restore this backup runs the one-transaction replace, then re-plans reminders (never asking for permission).
 */
export function RestorePreviewScreen() {
  const colors = useColors();
  const picked = usePickedBackup((s) => s.picked);
  const [busy, setBusy] = useState(false);

  function close() {
    router.back();
    usePickedBackup.getState().set(null);
  }

  async function onRestore() {
    if (!picked || busy) return;
    setBusy(true);
    try {
      const result = restoreBackup(db, picked.data);
      if (result === "workout-in-progress") {
        Alert.alert("Workout in progress", "Finish or discard your workout first.");
        return;
      }
      // The settings stores cache the old row; reload them so the restored values show and are never written back over it.
      unitStore.getState().load();
      workoutStore.getState().load();
      reminderStore.getState().load();
      void refreshReminders();
      close();
      // Restoring from Welcome finishes onboarding (the restored file leaves the flag false on a fresh install), which
      // sends the lifter to Today. From Your data it is already done and this is a no-op.
      try {
        if (!onboardingStore.getState().onboarded) onboardingStore.getState().finish();
      } catch {
        // The restore itself committed, so never report it as failed.
        Alert.alert("Backup restored", "Your data is back, but setup couldn't finish. Close and reopen Increment.");
        return;
      }
      Alert.alert("Backup restored", "Your routines, workouts, custom exercises and settings are back.");
    } catch (e) {
      if (e instanceof MissingLibraryExerciseError) {
        Alert.alert("Couldn’t restore the backup", MISSING_LIBRARY_MESSAGE);
      } else {
        Alert.alert("Couldn’t restore the backup", "Your data is unchanged. Try again in a moment.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!picked) return null;
  const counts = backupCounts(picked.data);
  const s = picked.data.userSettings;
  const rows: [string, string][] = [
    ["Routines", String(counts.routines)],
    ["Workouts", String(counts.workouts)],
    ["Sets", String(counts.sets)],
    ["Custom exercises", String(counts.customExercises)],
    ["Settings", s ? settingsSummary(s.unit, s.defaultRestS) : "Not in this file"],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <BackTitleHeader title="Restore a backup" subtitle="Check what’s inside before you restore it." onBack={close} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.xl - 4, paddingBottom: spacing.xl }}>
        <FileSummaryCard
          name={picked.name}
          detail={`.increment file${picked.bytes !== null ? ` · ${fileSizeText(picked.bytes)}` : ""}`}
          rows={rows}
        >
          <Pressable
            accessibilityRole="button"
            onPress={close}
            style={({ pressed }) => ({
              minHeight: size.settingsRow,
              justifyContent: "center",
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: colors.line,
              opacity: pressed ? opacity.pressed : 1,
            })}
          >
            <Text tone="accent" style={{ fontSize: fontSize.body, fontFamily: fontFamily.semibold }}>
              Choose a different file
            </Text>
          </Pressable>
        </FileSummaryCard>
        <Text tone="muted" style={{ marginHorizontal: 2, marginTop: spacing.md, fontSize: fontSize.small, lineHeight: lineHeight.small }}>
          <Text tone="ink" style={{ fontSize: fontSize.small, fontFamily: fontFamily.semibold }}>
            This replaces everything on this phone
          </Text>
          : routines, workouts, custom exercises and settings. It can’t be undone. Your Pro purchase isn’t touched.
        </Text>
      </ScrollView>
      <BottomBar>
        <Button label="Restore this backup" stretch disabled={busy} onPress={onRestore} />
      </BottomBar>
    </View>
  );
}
