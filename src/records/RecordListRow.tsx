import { View } from "react-native";

import { Tag, Text } from "@/components";
import { fontFamily, fontSize, letterSpacing, lineHeight, progressPage, spacing, useColors } from "@/theme";

import { recordRowLabel, valueParts, type RecordRow } from "./recordRowText";

/**
 * The one record row (Progress and All records): name, then the date with the New tag after it, and the value with its
 * unit on the right (a grey dash when empty). One accessible element, ending ", new record" when new.
 */
export function RecordListRow({ row, first }: { row: RecordRow; first: boolean }) {
  const colors = useColors();
  return (
    <View
      accessible
      accessibilityLabel={recordRowLabel(row)}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        minHeight: progressPage.recordRow,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.hairline,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text numberOfLines={1} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
          {row.label}
        </Text>
        {row.dateLabel ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.snug }}>
            <Text numeric tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
              {row.dateLabel}
            </Text>
            {row.isNew ? <Tag kind="new" label="New" /> : null}
          </View>
        ) : null}
      </View>
      {row.value ? (
        <Text numeric style={{ fontFamily: fontFamily.bold, fontSize: fontSize.body, lineHeight: lineHeight.label, letterSpacing: letterSpacing.value }}>
          {valueParts(row.value).map((part, i) =>
            part.unit ? (
              <Text key={i} tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption, letterSpacing: 0 }}>
                {part.text}
              </Text>
            ) : (
              part.text
            ),
          )}
        </Text>
      ) : (
        <Text style={{ color: colors.iconFaint, fontFamily: fontFamily.bold, fontSize: fontSize.body, letterSpacing: letterSpacing.value }}>–</Text>
      )}
    </View>
  );
}
