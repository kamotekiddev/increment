import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { shareFile, writeBackupFile } from "@/backup/backupShare";
import { SubScreenHeader, BottomBar, Button, Text } from "@/components";
import { useUnit } from "@/settings";
import { fontFamily, fontSize, lineHeight, noteRow, radius, rangeControl, size, spacing, useColors } from "@/theme";

import { buildExport, csvText, EXPORT_RANGES, exportFileName, previewLines, type ExportRange } from "./exportBuild";
import { buildReport, reportFileName, reportHtml, reportSummary } from "./reportBuild";
import { clearStaleExports, writeReportFile } from "./reportFile";

type Format = "csv" | "pdf";

const FORMATS: { value: Format; label: string; detail: string }[] = [
  { value: "csv", label: "Spreadsheet", detail: "Every done set as CSV. Opens in Excel or Sheets." },
  { value: "pdf", label: "PDF report", detail: "Totals, records and a chart per exercise, to share with a coach." },
];

/**
 * Export progress (Pro): Spreadsheet ticked (or the PDF report), a Time range, the Preview and "Export N sets", which
 * hands the file to the share sheet. Both formats read the same sets, so the count is the same.
 */
export function ExportScreen() {
  const colors = useColors();
  const { unit } = useUnit();
  const [format, setFormat] = useState<Format>("csv");
  const [range, setRange] = useState<ExportRange>("all");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  // A screen left open across midnight (or the app in the background) would keep a stale window and count.
  useFocusEffect(useCallback(() => setNow(Date.now()), []));
  const build = useMemo(() => buildExport(range, now), [range, now]);
  const report = useMemo(() => (format === "pdf" ? buildReport(range, now, unit, build.rows) : null), [format, range, now, unit, build]);
  const preview = format === "pdf" && report ? [reportSummary(report)] : previewLines(build.rows);
  const empty = build.setCount === 0;

  async function onExport() {
    if (busy || empty) return;
    setBusy(true);
    try {
      clearStaleExports();
      // Build again from the clock at the moment of export, so the content and the file name's date always agree.
      const at = Date.now();
      const today = new Date(at);
      const fresh = buildExport(range, at);
      const file =
        format === "pdf"
          ? await writeReportFile(reportFileName(today), reportHtml(buildReport(range, at, unit, fresh.rows), unit, today))
          : writeBackupFile(exportFileName(today), csvText(fresh.rows));
      const result = await shareFile(file, format === "pdf" ? "application/pdf" : "text/csv", "Save or share export");
      if (result === "failed") Alert.alert("Couldn't share the export", "Your data is unchanged. Try again in a moment.");
    } catch {
      Alert.alert("Couldn't create the export", "Your data is unchanged. Try again in a moment.");
    } finally {
      // The file stays in the cache until the next export (clearStaleExports): a receiving app may read it after the sheet closes.
      setBusy(false);
    }
  }

  const heading = { marginHorizontal: spacing.snug, marginBottom: spacing.sm, fontSize: fontSize.small, fontFamily: fontFamily.semibold } as const;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SubScreenHeader title="Export progress" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.xl - 4, paddingBottom: spacing.xl, gap: spacing.xl - 4 }}>
        <View>
          <Text tone="muted" accessibilityRole="header" style={heading}>
            Format
          </Text>
          <View style={{ backgroundColor: colors.card, borderRadius: radius.panel, paddingHorizontal: spacing.lg }}>
            {FORMATS.map((f, i) => {
              const on = f.value === format;
              return (
                <Pressable
                  key={f.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${f.label}, ${f.detail}`}
                  onPress={() => setFormat(f.value)}
                  style={{
                    minHeight: size.settingsRow,
                    paddingVertical: spacing.sm + 1,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: noteRow.rowGap,
                    borderTopWidth: i > 0 ? StyleSheet.hairlineWidth : 0,
                    borderTopColor: colors.hairline,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fontSize.body, fontFamily: fontFamily.medium }}>{f.label}</Text>
                    <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.small }}>
                      {f.detail}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: size.radio,
                      height: size.radio,
                      borderRadius: radius.pill,
                      borderWidth: on ? size.radio / 2 - size.radioDot / 2 : 2,
                      borderColor: on ? colors.accent : colors.lineStrong,
                      backgroundColor: colors.card,
                    }}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <Text tone="muted" accessibilityRole="header" style={heading}>
            Time range
          </Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Time range" style={{ flexDirection: "row", gap: rangeControl.gap, padding: rangeControl.inset, backgroundColor: colors.line, borderRadius: radius.sm }}>
            {EXPORT_RANGES.map((r) => {
              const on = r.value === range;
              return (
                <Pressable
                  key={r.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={r.label}
                  onPress={() => setRange(r.value)}
                  style={{ flex: 1, height: rangeControl.height, borderRadius: radius.sm - 2, alignItems: "center", justifyContent: "center", backgroundColor: on ? colors.card : "transparent" }}
                >
                  <Text tone={on ? "ink" : "muted"} style={{ fontSize: fontSize.label, fontFamily: fontFamily.semibold }}>
                    {r.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View>
          <Text tone="muted" accessibilityRole="header" style={heading}>
            Preview
          </Text>
          <View style={{ backgroundColor: colors.card, borderRadius: radius.panel, paddingHorizontal: spacing.lg }}>
            {(empty ? ["No sets in this range."] : preview).map((line, i) => (
              <Text
                key={i}
                tone={empty ? "muted" : "ink"}
                numberOfLines={1}
                style={{
                  paddingVertical: spacing.sm + 1,
                  fontSize: fontSize.small,
                  lineHeight: lineHeight.small,
                  borderTopWidth: i > 0 ? StyleSheet.hairlineWidth : 0,
                  borderTopColor: colors.hairline,
                }}
              >
                {line}
              </Text>
            ))}
          </View>
          <Text tone="muted" style={{ marginHorizontal: spacing.snug, marginTop: spacing.sm, fontSize: fontSize.caption, lineHeight: lineHeight.small }}>
            This is a copy for reading, not a backup. It cannot be restored into Increment.
          </Text>
        </View>
      </ScrollView>
      <BottomBar>
        {empty ? (
          <Text tone="muted" accessibilityRole="alert" style={{ fontSize: fontSize.label, textAlign: "center" }}>
            No sets in this range.
          </Text>
        ) : null}
        <Button label={`Export ${build.setCount} ${build.setCount === 1 ? "set" : "sets"}`} stretch disabled={empty || busy} onPress={onExport} />
      </BottomBar>
    </View>
  );
}
