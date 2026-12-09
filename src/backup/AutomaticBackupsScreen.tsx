import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { SubScreenHeader, BottomSheet, PromptHeader, SettingsSwitch, Text } from "@/components";
import { useIsPro } from "@/pro";
import { SettingsRow, SettingsSection } from "@/settings";
import { fontFamily, fontSize, lineHeight, noteRow, opacity, radius, size as sizes, spacing, useColors } from "@/theme";

import { folderLabel, KEEP_OPTIONS, keepReach, type Keep } from "./autoBackupText";
import { openAutoBackupFolder, pickAutoBackupFolder, runAutoBackup } from "./autoBackupFolder";
import { FREQUENCY_OPTIONS, type Frequency } from "./autoBackupDue";
import { readAutoBackupFailing, readAutoBackupSettings, writeAutoBackupFailing, writeAutoBackupFrequency, writeAutoBackupKeep, writeAutoBackupOn, type AutoBackupSettings } from "./autoBackupSettings";
import { recordAutoBackupResult } from "./autoBackupRun";
import { readLastBackup } from "./backupQueries";
import { lastBackupLabel } from "./backupText";

const IOS_FOLDER_LABEL = "On this iPhone › Increment";

/**
 * Automatic backups (Pro): the switch, Last backup with Back up now, and Where to save (Folder, Keep). On Android the
 * first turn-on opens the folder picker (backing out leaves it off); on iOS it turns on at once. Turning on and Back up
 * now each write a backup right away. How often picks when the app writes by itself (see `autoBackupTrigger.ts`).
 */
export function AutomaticBackupsScreen() {
  const colors = useColors();
  const isPro = useIsPro();
  const [settings, setSettings] = useState<AutoBackupSettings>(readAutoBackupSettings);
  const [lastBackupAt, setLastBackupAt] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(readAutoBackupFailing);
  const [keepOpen, setKeepOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setSettings(readAutoBackupSettings());
      setLastBackupAt(readLastBackup());
      setFailed(readAutoBackupFailing());
    }, []),
  );

  // The screen is for Pro only; a lifter who lost Pro while it was open goes back to Your data.
  useEffect(() => {
    if (!isPro && router.canGoBack()) router.back();
  }, [isPro]);

  const reload = () => {
    setSettings(readAutoBackupSettings());
    setLastBackupAt(readLastBackup());
    setFailed(readAutoBackupFailing());
  };

  /**
   * Opens the Android folder picker. A new folder clears the failure flag (the old failure was about the old folder); a
   * failed pick (not a back-out) says so plainly. Returns true when a folder was picked.
   */
  async function pickFolder(): Promise<boolean> {
    const result = await pickAutoBackupFolder();
    if (result === "picked") writeAutoBackupFailing(false);
    else if (result === "failed") Alert.alert("Couldn't use that folder", "Pick another folder and try again.");
    return result === "picked";
  }

  /** Android with no usable folder opens the picker first. Returns false when the lifter backed out or it failed. */
  async function ensureFolder(): Promise<boolean> {
    if (Platform.OS !== "android" || openAutoBackupFolder() !== null) return true;
    return pickFolder();
  }

  async function writeNow(): Promise<void> {
    setBusy(true);
    try {
      recordAutoBackupResult(runAutoBackup(Date.now()), false);
    } finally {
      setBusy(false);
      reload();
    }
  }

  async function onToggle(next: boolean) {
    if (busy) return;
    if (!next) {
      writeAutoBackupOn(false);
      writeAutoBackupFailing(false);
      reload();
      return;
    }
    setBusy(true);
    const ready = await ensureFolder();
    if (!ready) {
      setBusy(false);
      reload();
      return;
    }
    writeAutoBackupOn(true);
    await writeNow();
  }

  async function onBackUpNow() {
    if (busy) return;
    setBusy(true);
    if (!(await ensureFolder())) {
      setBusy(false);
      reload();
      return;
    }
    await writeNow();
  }

  async function onChangeFolder() {
    if (busy || Platform.OS !== "android") return;
    setBusy(true);
    await pickFolder();
    setBusy(false);
    reload();
  }

  function chooseFrequency(frequency: Frequency) {
    writeAutoBackupFrequency(frequency);
    reload();
  }

  function chooseKeep(keep: Keep) {
    writeAutoBackupKeep(keep);
    setKeepOpen(false);
    reload();
  }

  const folderText = Platform.OS === "ios" ? IOS_FOLDER_LABEL : settings.folder ? folderLabel(settings.folder) : "Choose a folder";
  const statusText = failed ? `${lastBackupLabel(lastBackupAt)} · Couldn't save the latest backup` : lastBackupLabel(lastBackupAt);
  const lastBackupValue = lastBackupLabel(lastBackupAt).replace(/^Last backup /, "");
  const saveNote =
    Platform.OS === "ios"
      ? "Backups are saved in the Increment folder in Files. Copy them somewhere safe so a lost phone doesn't lose your training."
      : "Pick a cloud folder so a lost phone doesn't lose your training. Restore from Your data or Welcome back.";

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SubScreenHeader title="Automatic backups" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.xl - 4, paddingBottom: spacing.xxl * 2, gap: spacing.xl - 4 }}>
        <SettingsSection
          note={
            failed ? (
              <Text tone="danger" style={{ marginHorizontal: spacing.snug, marginTop: spacing.sm, fontSize: fontSize.caption, lineHeight: lineHeight.small }}>
                {statusText}
              </Text>
            ) : undefined
          }
        >
          <SettingsRow label="Back up automatically">
            <SettingsSwitch value={settings.on} onValueChange={onToggle} accessibilityLabel="Back up automatically" />
          </SettingsRow>
          <SettingsRow label="Last backup" value={lastBackupValue} />
          <SettingsRow accent label={busy ? "Backing up…" : "Back up now"} accessibilityLabel="Back up now" onPress={busy ? undefined : onBackUpNow} />
        </SettingsSection>

        <SettingsSection title="How often">
          {FREQUENCY_OPTIONS.map((option) => {
            const on = option.value === settings.frequency;
            const caption = option.value === "afterEvery" ? "Recommended. Backs up each time you finish a workout." : option.caption;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityLabel={`${option.label}, ${caption}`}
                accessibilityState={{ selected: on }}
                onPress={() => chooseFrequency(option.value)}
                style={({ pressed }) => ({
                  minHeight: sizes.settingsRow,
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.sm + 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: noteRow.rowGap,
                  opacity: pressed ? opacity.pressed : 1,
                })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fontSize.body, fontFamily: fontFamily.medium }}>{option.label}</Text>
                  <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.small }}>
                    {caption}
                  </Text>
                </View>
                <View
                  style={{
                    width: sizes.radio,
                    height: sizes.radio,
                    borderRadius: radius.pill,
                    borderWidth: on ? sizes.radio / 2 - sizes.radioDot / 2 : 2,
                    borderColor: on ? colors.accent : colors.lineStrong,
                    backgroundColor: colors.card,
                  }}
                />
              </Pressable>
            );
          })}
        </SettingsSection>

        <SettingsSection title="Where to save" note={saveNote}>
          <SettingsRow
            label="Folder"
            value={folderText}
            chevron={Platform.OS === "android"}
            onPress={Platform.OS === "android" ? onChangeFolder : undefined}
          />
          <SettingsRow label="Keep" value={`Last ${settings.keep} backups`} chevron onPress={() => setKeepOpen(true)} />
        </SettingsSection>
      </ScrollView>

      <BottomSheet visible={keepOpen} onDismiss={() => setKeepOpen(false)}>
        <PromptHeader title="Keep" body="How many automatic backups stay in the folder. Older ones are deleted. Your own backups are never touched." />
        <View style={{ backgroundColor: colors.card, borderRadius: radius.panel, paddingHorizontal: spacing.lg, marginTop: spacing.sm }}>
          {KEEP_OPTIONS.map((k, i) => {
            const on = k === settings.keep;
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={`Last ${k}, ${keepReach(k, settings.frequency)}`}
                accessibilityState={{ selected: on }}
                onPress={() => chooseKeep(k)}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: noteRow.rowGap,
                  minHeight: sizes.settingsRow,
                  borderTopWidth: i > 0 ? StyleSheet.hairlineWidth : 0,
                  borderTopColor: colors.hairline,
                  opacity: pressed ? opacity.pressed : 1,
                })}
              >
                <View style={{ flex: 1, paddingVertical: spacing.sm }}>
                  <Text style={{ fontSize: fontSize.body, fontFamily: on ? fontFamily.semibold : fontFamily.medium }}>Last {k}</Text>
                  <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.small }}>
                    {keepReach(k, settings.frequency)}
                  </Text>
                </View>
                {on ? <Ionicons name="checkmark" size={20} color={colors.accent} /> : null}
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}
