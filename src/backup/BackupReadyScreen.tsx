import { router } from "expo-router";
import { useState, type ReactNode } from "react";
import { Alert, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomBar, Button, Text } from "@/components";
import { fontFamily, minTouch, fontSize, lineHeight, spacing, textStyle, useColors } from "@/theme";

import { contentFingerprint } from "./autoBackupText";
import { writeLastBackupHash } from "./autoBackupSettings";
import { readLastBackup, writeLastBackup } from "./backupQueries";
import { deleteCachedFile, saveBackupToFolder, shareBackupFile } from "./backupShare";
import { fileSizeText, lastBackupAfterFolderSave, lastBackupAfterShareOn } from "./backupText";
import { FileSummaryCard } from "./FileSummaryCard";
import { useReadyBackup } from "./readyStore";

/** A phrase set in bold ink inside a step. */
function Strong({ children }: { children: string }) {
  return (
    <Text tone="ink" style={{ fontSize: fontSize.label, lineHeight: lineHeight.label, fontFamily: fontFamily.semibold }}>
      {children}
    </Text>
  );
}

const NEW_PHONE_STEPS: ReactNode[] = [
  <>
    Install Increment and tap <Strong>Restore from a backup</Strong>.
  </>,
  "Choose this file from Files, Drive or your messages.",
  <>
    Tap <Strong>Restore purchase</Strong> to unlock Pro again.
  </>,
];

/**
 * Backup ready: the file just built, its counts and the "On your new phone" steps. On iOS, Save or share file opens the
 * share sheet and Last backup moves only when the sheet reports the share finished. On Android the share sheet has no
 * "Save to device" and can't report an outcome, so Save to a folder is the main button (the only one that moves Last
 * backup) and Share is secondary. A cancelled pick or share changes nothing.
 */
export function BackupReadyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const ready = useReadyBackup((s) => s.ready);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isAndroid = Platform.OS === "android";

  function close() {
    if (ready) deleteCachedFile(ready.file.uri);
    router.back();
    useReadyBackup.getState().set(null);
  }

  async function onShare() {
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await shareBackupFile(ready.file);
      storeLastBackup(lastBackupAfterShareOn(Platform.OS, result, Date.now(), readLastBackup()));
      // iOS reports a finished share; Android can't, so its Share button never confirms or closes.
      if (result === "shared" && !isAndroid) finish("Backup shared", "Your backup file was shared.");
    } finally {
      setBusy(false);
    }
  }

  async function onSaveToFolder() {
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await saveBackupToFolder(ready.backup.fileName, ready.backup.text);
      if (result === "failed") setError("Couldn't save the backup there. Try another folder, or use Share.");
      storeLastBackup(lastBackupAfterFolderSave(result, Date.now(), readLastBackup()));
      if (result === "saved") finish("Backup saved", "Your backup is in the folder you chose.");
    } finally {
      setBusy(false);
    }
  }

  /** The backup is safe: close Backup ready, then confirm over the Your data screen. */
  function finish(title: string, message: string) {
    close();
    Alert.alert(title, message);
  }

  /** A backup that counts moves Last backup and stores the content fingerprint, so "changed" is judged from it. */
  function storeLastBackup(next: number | null) {
    if (next === null || next === readLastBackup() || !ready) return;
    writeLastBackup(next);
    writeLastBackupHash(contentFingerprint(ready.backup.text));
  }

  if (!ready) return null;
  const { backup, file } = ready;
  const rows: [string, string][] = [
    ["Routines", String(backup.counts.routines)],
    ["Workouts", String(backup.counts.workouts)],
    ["Sets", String(backup.counts.sets)],
    ["Records", String(backup.counts.records)],
    ["Settings", backup.settingsText],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* The canvas draws Backup ready with a large title under an empty 44 pt header row (no way back from here). */}
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: insets.top + spacing.sm + minTouch + spacing.md, paddingBottom: spacing.xl }}>
        <Text accessibilityRole="header" style={[textStyle.screenTitle, { fontFamily: fontFamily.bold, paddingHorizontal: 2 }]}>
          Backup ready
        </Text>
        <Text tone="muted" style={{ marginTop: spacing.snug, paddingHorizontal: 2, marginBottom: spacing.xl - 4, fontSize: fontSize.body, lineHeight: lineHeight.action }}>
          Save it somewhere you can reach from your new phone.
        </Text>
        <FileSummaryCard name={backup.fileName.replace(/\.increment$/, "")} detail={`.increment file · ${fileSizeText(file.bytes)}`} rows={rows} />
        <Text
          accessibilityRole="header"
          tone="muted"
          style={{ marginHorizontal: 2, marginTop: spacing.xl - 4, marginBottom: spacing.sm, fontSize: fontSize.small, fontFamily: fontFamily.semibold }}
        >
          On your new phone
        </Text>
        <View style={{ gap: 10, paddingHorizontal: 2 }}>
          {NEW_PHONE_STEPS.map((step, i) => (
            <View key={i} style={{ flexDirection: "row", gap: spacing.md }}>
              <Text tone="muted" style={{ width: 14, fontSize: fontSize.label, lineHeight: lineHeight.label, fontFamily: fontFamily.bold }}>
                {i + 1}
              </Text>
              <Text tone="soft" style={{ flex: 1, fontSize: fontSize.label, lineHeight: lineHeight.label }}>
                {step}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <BottomBar>
        {error ? (
          <Text tone="muted" accessibilityRole="alert" style={{ fontSize: fontSize.label, textAlign: "center" }}>
            {error}
          </Text>
        ) : null}
        {isAndroid ? (
          <>
            <Button label="Save to a folder" stretch lead disabled={busy} onPress={onSaveToFolder} />
            <Button label="Share" variant="outlined" stretch lead disabled={busy} onPress={onShare} />
          </>
        ) : (
          <Button label="Save or share file" stretch lead disabled={busy} onPress={onShare} />
        )}
        <Button label="Done" variant="text" stretch onPress={close} />
      </BottomBar>
    </View>
  );
}
