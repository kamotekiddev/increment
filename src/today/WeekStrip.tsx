import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";

import { stripTickCue } from "@/a11y/stateCues";
import { Text } from "@/components";
import { fontFamily, fontSize, radius, size, spacing, train, useColors } from "@/theme";

import type { StripDay } from "./todayState";
import { stripLabel } from "./todayText";

/** Size of the done tick: bigger than the dot slot, centred on it (overflow is visible). */
const tickSize = 12;

/**
 * Seven days, Sunday first, each a day name over a date number, drawn straight on the screen (no
 * card). Today is filled with the accent, also on a rest day, with a white dot while its workout is
 * still to do (a tick once done); an accent dot under another day means a workout was done there.
 * Not tappable, and a passed planned day has no "missed" look.
 */
export function WeekStrip({ days }: { days: StripDay[] }) {
  const colors = useColors();
  return (
    <View accessibilityLabel="This week" style={{ flexDirection: "row", gap: spacing.xs }}>
      {days.map((day) => {
        const filled = day.isToday;
        const tick = filled ? stripTickCue({ done: day.done, filled }) : null;
        return (
          <View
            key={day.label}
            accessible
            accessibilityLabel={stripLabel(day)}
            style={{
              flex: 1,
              alignItems: "center",
              gap: 3,
              paddingTop: spacing.sm,
              paddingBottom: 7,
              borderRadius: radius.sm,
              backgroundColor: filled ? colors.accent : "transparent",
            }}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              tone={filled ? "onAccent" : "muted"}
              style={{ fontFamily: fontFamily.medium, fontSize: train.stripDay, lineHeight: train.stripDayLine }}
              numberOfLines={1}
            >
              {day.label}
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              numeric
              tone={filled ? "onAccent" : "ink"}
              style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.action, lineHeight: 20 }}
            >
              {day.dayNumber}
            </Text>
            <View style={{ width: size.dot, height: size.dot, alignItems: "center", justifyContent: "center" }}>
              {tick ? (
                // A tick for a finished day, drawn over the dot's slot so the cell keeps its height.
                <Ionicons name="checkmark" size={tickSize} color={tick === "onAccent" ? colors.onAccent : colors.accent} />
              ) : (
                <View
                  style={{
                    width: size.dot,
                    height: size.dot,
                    borderRadius: radius.pill,
                    backgroundColor: filled ? (day.planned && !day.done ? colors.onAccent : "transparent") : day.done ? colors.accent : "transparent",
                  }}
                />
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
