import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { Pill, Text } from "@/components";
import { borderWidth, fontFamily, fontSize, lineHeight, opacity, radius, routineTile, size, spacing, useColors } from "@/theme";

import { routineRowLabel, routineTileDays, routineTileExercises } from "./routineListText";
import type { RoutineListItem } from "./routineQueries";

export interface RoutineTileProps {
  routine: RoutineListItem;
  onPress: () => void;
  /** A Locked routine (free plan, past the free limit): grey text, a lock and a Pro tag in the footer. */
  locked?: boolean;
  /** Its workout is in progress: an accent outline and "In progress" in the footer. */
  inProgress?: boolean;
}

/** A routine tile for the Routines grid: days in the accent, the name, and a footer (exercise count, Pro tag or In progress). */
export function RoutineTile({ routine, onPress, locked = false, inProgress = false }: RoutineTileProps) {
  const colors = useColors();
  const active = inProgress && !locked;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={routineRowLabel(routine.name, routine.days, routine.exerciseCount, locked, active)}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: routineTile.minHeight,
        justifyContent: "space-between",
        gap: spacing.md,
        padding: routineTile.padding - borderWidth.outline,
        borderRadius: radius.panel,
        backgroundColor: colors.card,
        // Every tile keeps the outline's width (card-coloured unless in progress) and gives it back in padding, so content never shifts.
        borderWidth: borderWidth.outline,
        borderColor: active ? colors.accent : colors.card,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <View style={{ gap: spacing.snug }}>
        <Text
          numberOfLines={1}
          style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle, color: locked ? colors.iconFaint : colors.accent }}
        >
          {routineTileDays(routine.days)}
        </Text>
        <Text
          numberOfLines={2}
          style={{
            fontFamily: fontFamily.bold,
            fontSize: routineTile.nameSize,
            lineHeight: routineTile.nameLine,
            letterSpacing: -0.4,
            color: locked ? colors.iconFaint : colors.ink,
          }}
        >
          {routine.name}
        </Text>
      </View>
      {active ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.snug }}>
          <View style={{ width: routineTile.dot, height: routineTile.dot, borderRadius: routineTile.dot / 2, backgroundColor: colors.accent }} />
          <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
            In progress
          </Text>
        </View>
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm }}>
          <Text style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle, color: locked ? colors.iconFaint : colors.inkMuted }}>
            {routineTileExercises(routine.exerciseCount)}
          </Text>
          {locked ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
              <Ionicons name="lock-closed-outline" size={size.lockGlyph} color={colors.inkMuted} />
              <Pill label="Pro" tone="neutral" />
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
