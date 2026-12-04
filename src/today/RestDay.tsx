import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, radius, spacing, train, useColors } from "@/theme";

import { ExercisePreviewCard } from "./ExercisePreviewCard";
import type { NextPreview } from "./nextPreview";
import type { TodayState } from "./todayState";
import { previewHeaderLabel, restBannerText, weekBarLabel, weekBarSegments } from "./todayText";

type Rest = Extract<TodayState, { kind: "rest" }>;

/** The rest-day body: "Recover today", one bar segment per planned workout, then the Next Routine and its first exercises. */
export function RestDay({ state, preview }: { state: Rest; preview: NextPreview | undefined }) {
  const colors = useColors();
  const bar = weekBarSegments(state.week.planned, state.week.done);
  return (
    <>
      <View style={{ paddingHorizontal: 2 }}>
        <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.7 }}>
          Recover today
        </Text>
        <Text tone="muted" style={{ marginTop: spacing.snug, fontSize: fontSize.body, lineHeight: 23 }}>
          {restBannerText(state.week.planned, state.week.done)}
        </Text>
        {bar.total > 0 ? (
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={weekBarLabel(bar.total, bar.filled)}
            style={{ flexDirection: "row", gap: spacing.snug, marginTop: 18 }}
          >
            {Array.from({ length: bar.total }, (_, i) => (
              <View
                key={i}
                style={{ flex: 1, height: train.weekBar, borderRadius: radius.pill, backgroundColor: i < bar.filled ? colors.accent : colors.line }}
              />
            ))}
          </View>
        ) : null}
      </View>

      {state.next && preview ? (
        <View style={{ gap: spacing.sm }}>
          <View
            accessible
            accessibilityLabel={previewHeaderLabel(`Next: ${state.next.routineName}`, state.next.weekday)}
            style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: spacing.md, paddingHorizontal: 2 }}
          >
            <Text tone="muted" accessibilityRole="header" style={{ flex: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
              {`Next: ${state.next.routineName}`}
            </Text>
            <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small }}>
              {state.next.weekday}
            </Text>
          </View>
          <ExercisePreviewCard preview={preview} rowHeight={train.restDayRow} />
        </View>
      ) : null}
    </>
  );
}
