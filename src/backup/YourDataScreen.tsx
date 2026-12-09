import Constants from "expo-constants";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, ScrollView, View } from "react-native";

import { SubScreenHeader, Button, Card, Text } from "@/components";
import { exportRow } from "@/export/exportPro";
import { useIsPro } from "@/pro";
import { SettingsRow, SettingsSection, useUnit } from "@/settings";
import { fontFamily, fontSize, lineHeight, radius, spacing, useColors } from "@/theme";

import { FREQUENCY_OPTIONS } from "./autoBackupDue";
import { readAutoBackupSettings, type AutoBackupSettings } from "./autoBackupSettings";
import { autoBackupRow, createBackupButton } from "./backupPro";
import { createBackup, readLastBackup, yourDataStats, type YourDataStats } from "./backupQueries";
import { writeBackupFile } from "./backupShare";
import { autoBackupSummary, backedUpLabel } from "./backupText";
import { DeleteAllCard } from "./DeleteAllCard";
import { RestoreRow } from "./RestoreCard";
import { useReadyBackup } from "./readyStore";

/**
 * Your data, opened from Settings. Top to bottom: what is stored on this phone and when it was last backed up, with the
 * Create backup button; Backups (Automatic backups); Restore and export; Delete all data. A free lifter sees the Create
 * backup button as "Unlock backups with Pro" and the Automatic backups and Export rows tagged Pro, opening the Paywall.
 */
export function YourDataScreen() {
  const colors = useColors();
  const isPro = useIsPro();
  const createBackupBtn = createBackupButton(isPro);
  const autoRow = autoBackupRow(isPro);
  const exportEntry = exportRow(isPro);
  const { unit } = useUnit();
  const [stats, setStats] = useState<YourDataStats>({ workouts: 0, sets: 0, records: 0 });
  const [backedUp, setBackedUp] = useState<{ at: number | null; label: string }>({ at: null, label: "No backup yet" });
  const [auto, setAuto] = useState<AutoBackupSettings>(() => readAutoBackupSettings());

  const load = useCallback(() => {
    setStats(yourDataStats(unit));
    const at = readLastBackup();
    setBackedUp({ at, label: backedUpLabel(at, Date.now()) });
    setAuto(readAutoBackupSettings());
  }, [unit]);
  // Read again each time the screen shows, so Last backup moves after Backup ready closes.
  useFocusEffect(load);

  function onCreateBackup() {
    try {
      const backup = createBackup(Date.now(), Constants.expoConfig?.version ?? "1.0.0");
      const file = writeBackupFile(backup.fileName, backup.text);
      useReadyBackup.getState().set({ backup, file });
      router.push("/backup-ready");
    } catch {
      Alert.alert("Couldn't create the backup", "Your data is unchanged. Try again in a moment.");
    }
  }

  const figures: { value: number; label: string }[] = [
    { value: stats.workouts, label: "workouts" },
    { value: stats.sets, label: "sets" },
    { value: stats.records, label: "records" },
  ];
  const frequencyLabel = FREQUENCY_OPTIONS.find((o) => o.value === auto.frequency)?.label ?? "";
  const hasBackup = backedUp.at !== null;
  const status = hasBackup ? `${backedUp.label}. Also saved on this phone.` : `Only on this phone. ${backedUp.label}.`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SubScreenHeader title="Your data" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.xl - 4, paddingBottom: spacing.xxl * 2, gap: spacing.xl - 4 }}>
        <View>
          <Card style={{ borderRadius: radius.panel }}>
            <View style={{ flexDirection: "row" }}>
              {figures.map((f) => (
                <View key={f.label} style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: fontSize.screen, lineHeight: lineHeight.screenHeader, fontFamily: fontFamily.bold, letterSpacing: -0.7 }}>{f.value}</Text>
                  <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                    {f.label}
                  </Text>
                </View>
              ))}
            </View>
            <Text
              tone={hasBackup ? "muted" : "soft"}
              style={{ marginTop: spacing.md + 2, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairline, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
            >
              {status}
            </Text>
          </Card>
          <View style={{ marginTop: spacing.md }}>
            <Button
              label={createBackupBtn.label}
              stretch
              lead
              onPress={() => (createBackupBtn.paywall ? router.push(createBackupBtn.paywall) : onCreateBackup())}
            />
          </View>
          <Text tone="muted" style={{ marginHorizontal: 2, marginTop: spacing.sm, fontSize: fontSize.caption, lineHeight: lineHeight.detail }}>
            One file with everything, ready to move to a new phone.
          </Text>
        </View>

        <SettingsSection title="Backups">
          <SettingsRow
            label="Automatic backups"
            chevron
            proTag={autoRow.showProTag}
            value={isPro ? autoBackupSummary(auto.on, frequencyLabel, auto.keep) : undefined}
            onPress={() => router.push(autoRow.path)}
          />
        </SettingsSection>

        <SettingsSection title="Restore and export">
          <RestoreRow />
          <SettingsRow
            label="Export progress"
            chevron
            proTag={exportEntry.showProTag}
            value={isPro ? "CSV or PDF" : undefined}
            onPress={() => router.push(exportEntry.path)}
          />
        </SettingsSection>

        <DeleteAllCard isPro={isPro} stats={stats} onCreateBackup={onCreateBackup} onDeleted={load} />
      </ScrollView>
    </View>
  );
}
