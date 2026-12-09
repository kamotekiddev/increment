import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, lineHeight, radius, spacing, useColors } from "@/theme";

/**
 * A backup file's card, shared by Restore a backup and Backup ready: the file name and its size, then one row per
 * count, each a muted label and a bold value. `children` are extra rows (a link), drawn under the counts.
 */
export function FileSummaryCard({ name, detail, rows, children }: { name: string; detail: string; rows: readonly (readonly [string, string])[]; children?: ReactNode }) {
  const colors = useColors();
  return (
    <View style={{ backgroundColor: colors.card, borderRadius: radius.panel, paddingHorizontal: spacing.lg }}>
      <View style={{ paddingTop: spacing.md + 2, paddingBottom: spacing.md }}>
        <Text numberOfLines={1} style={{ fontSize: fontSize.body, fontFamily: fontFamily.semibold }}>
          {name}
        </Text>
        <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.detail }}>
          {detail}
        </Text>
      </View>
      {rows.map(([label, value]) => (
        <View
          key={label}
          style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md, paddingVertical: spacing.sm + 1, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline }}
        >
          <Text tone="muted" style={{ fontSize: fontSize.label, lineHeight: lineHeight.label }}>
            {label}
          </Text>
          <Text style={{ fontSize: fontSize.label, lineHeight: lineHeight.label, fontFamily: fontFamily.semibold }}>{value}</Text>
        </View>
      ))}
      {children}
    </View>
  );
}
