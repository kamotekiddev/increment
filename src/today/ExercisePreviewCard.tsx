import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, spacing, radius, train, useColors } from "@/theme";

import { splitTarget, type NextPreview } from "./nextPreview";
import { previewRowLabel } from "./todayText";

/**
 * A white list of every exercise of a Routine, each with its Target (value in ink, unit muted),
 * or "No exercises yet". Nothing shows until the preview is read.
 */
export function ExercisePreviewCard({ preview, rowHeight = train.listRow }: { preview: NextPreview | undefined; rowHeight?: number }) {
  const colors = useColors();
  if (preview === undefined) return null;
  return (
    <View style={{ paddingHorizontal: spacing.lg, borderRadius: radius.panel, backgroundColor: colors.card }}>
      {preview.rows.length === 0 ? (
        <View style={{ minHeight: train.emptyRow, justifyContent: "center" }}>
          <Text tone="muted">No exercises yet</Text>
        </View>
      ) : (
        <>
          {preview.rows.map((row, i) => {
            const target = splitTarget(row.targetText);
            return (
              <View
                key={`${i}-${row.name}`}
                accessible
                accessibilityLabel={previewRowLabel(row.name, row.targetText)}
                style={{
                  minHeight: rowHeight,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: spacing.md,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: colors.hairline,
                }}
              >
                <Text variant="label" numberOfLines={1} style={{ flex: 1, fontSize: fontSize.body }}>
                  {row.name}
                </Text>
                <Text numeric style={{ fontFamily: fontFamily.semibold, letterSpacing: -0.3 }}>
                  {target.value}
                  <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption, letterSpacing: 0 }}>
                    {target.unit}
                  </Text>
                </Text>
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}
