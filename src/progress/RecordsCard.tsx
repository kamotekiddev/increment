import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, letterSpacing, lineHeight, spacing, useColors } from "@/theme";

import type { RecordRow } from "./progressQueries";
import { RecordsFrame, RecordsRowFrame } from "./RecordsFrame";

/** The Records list: one row per Record with its date, its value and a "New" mark when the last workout set it; "See all" on top (Pro tagged when free). */
export function RecordsCard({ rows, isPro, onSeeAll }: { rows: RecordRow[]; isPro: boolean; onSeeAll: () => void }) {
  const colors = useColors();
  return (
    <RecordsFrame
      link={{ label: isPro ? "See all" : "See all · Pro", accessibilityLabel: isPro ? "See all records" : "See all records, Pro", onPress: onSeeAll }}
    >
      {rows.map((row, i) => (
        <RecordsRowFrame
          key={row.name}
          first={i === 0}
          accessibilityLabel={[row.label, row.value ?? "none yet", row.dateLabel, row.isNew ? "new" : null].filter(Boolean).join(", ")}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{row.label}</Text>
            {row.dateLabel ? (
              <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                {row.dateLabel}
              </Text>
            ) : null}
          </View>
          <View style={{ alignItems: "flex-end", gap: spacing.xs / 2 }}>
            <Text style={{ fontFamily: fontFamily.bold, fontSize: fontSize.body, lineHeight: lineHeight.label, letterSpacing: letterSpacing.value }}>
              {row.value ?? "–"}
            </Text>
            {row.isNew ? (
              <Text style={{ color: colors.accent, fontFamily: fontFamily.semibold, fontSize: fontSize.caption, lineHeight: lineHeight.caption }}>New</Text>
            ) : null}
          </View>
        </RecordsRowFrame>
      ))}
    </RecordsFrame>
  );
}
