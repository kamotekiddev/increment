import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { deck, fontFamily, fontSize, opacity, radius, size, spacing, train, useColors } from "@/theme";

import { ExercisePreviewCard } from "./ExercisePreviewCard";
import type { NextPreview } from "./nextPreview";
import type { TodayState } from "./todayState";
import { previewHeaderLabel, restCardParts, restCardText, weekBarLabel, weekBarSegments } from "./todayText";

type Rest = Extract<TodayState, { kind: "rest" }>;

/** The rest-day body: a white card with "Recover today", the week's progress and one bar segment per planned workout, then a tappable Next Routine row and its first exercises. */
export function RestDay({ state, preview }: { state: Rest; preview: NextPreview | undefined }) {
  const colors = useColors();
  const bar = weekBarSegments(state.week.planned, state.week.done);
  const next = state.next;
  return (
    <>
      <View
        style={{
          minHeight: deck.cardHeight,
          backgroundColor: colors.card,
          borderRadius: radius.panel,
          padding: spacing.xl - spacing.xs,
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.7 }}>
            Recover today
          </Text>
          <Text tone="muted" style={{ marginTop: spacing.snug, fontSize: fontSize.body, lineHeight: 23 }}>
            Muscles grow while you rest.
          </Text>
        </View>
        <View>
          <Text numeric accessibilityLabel={restCardText(state.week.planned, state.week.done)} tone="muted" style={{ fontSize: fontSize.body, lineHeight: 23 }}>
            <Text numeric tone="accent" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.body, lineHeight: 23 }}>
              {restCardParts(state.week.planned, state.week.done).strong}
            </Text>
            {` ${restCardParts(state.week.planned, state.week.done).rest}`}
          </Text>
          {bar.total > 0 ? (
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel={weekBarLabel(bar.total, bar.filled)}
              style={{ flexDirection: "row", gap: spacing.snug, marginTop: spacing.md }}
            >
              {Array.from({ length: bar.total }, (_, i) => (
                <View
                  key={i}
                  style={{ flex: 1, height: train.weekBar, borderRadius: radius.pill, backgroundColor: i < bar.filled ? colors.accent : colors.track }}
                />
              ))}
            </View>
          ) : null}
        </View>
      </View>

      {next && preview ? (
        <View style={{ gap: spacing.sm }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={previewHeaderLabel(`Next: ${next.routineName}`, next.weekday)}
            onPress={() => router.push({ pathname: "/routines/[id]", params: { id: String(next.routineId) } })}
            style={({ pressed }) => ({
              minHeight: train.restDayRow,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              paddingHorizontal: 2,
              opacity: pressed ? opacity.pressed : 1,
            })}
          >
            <Text tone="muted" numberOfLines={1} style={{ flex: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
              {`Next: ${next.routineName}`}
            </Text>
            <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small }}>
              {next.weekday}
            </Text>
            <Ionicons name="chevron-forward" size={size.icon} color={colors.inkMuted} />
          </Pressable>
          <ExercisePreviewCard preview={preview} rowHeight={train.restDayRow} />
        </View>
      ) : null}
    </>
  );
}
