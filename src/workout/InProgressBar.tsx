import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, opacity, spacing, train, useColors } from "@/theme";

import { barText, resumeBarLabel } from "./elapsedText";
import type { InProgressWorkout } from "./inProgressQueries";
import { routineLabel } from "./routineLabel";

export interface InProgressBarProps {
  workout: InProgressWorkout;
  now: number;
  onPress: () => void;
}

/** The "Workout in progress" bar: full width, on the light green accent tint so it is seen at once, sitting right above the tab bar. Tapping it reopens the workout. */
export function InProgressBar({ workout, now, onPress }: InProgressBarProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={resumeBarLabel(routineLabel(workout.routineName), workout.startedAt, now)}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: train.inProgressBar,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.sm,
        paddingHorizontal: train.side,
        backgroundColor: colors.accentTint,
        borderTopWidth: 1,
        borderTopColor: colors.accentTintLine,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />
      <View style={{ flex: 1 }}>
        <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption, lineHeight: 16 }}>
          Workout in progress
        </Text>
        <Text numeric numberOfLines={1} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: 20 }}>
          {barText(routineLabel(workout.routineName), workout.startedAt, now)}
        </Text>
      </View>
      <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body }}>
        Resume
      </Text>
    </Pressable>
  );
}
