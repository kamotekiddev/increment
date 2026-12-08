import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { ProTag, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, routineRow, size, spacing, useColors } from "@/theme";

import { routineRowText } from "./routineListText";
import type { RoutineListItem } from "./routineQueries";

export interface RoutineRowProps {
  routine: RoutineListItem;
  onPress: () => void;
  /** A Locked routine (free plan, past the free limit): grey name, a lock and a Pro tag. */
  locked?: boolean;
  /** Its workout is in progress: an accent dot and "In progress" before the days. */
  inProgress?: boolean;
}

/** One row of the Routines list: name over "{days} · {n} exercises", with a chevron. The whole row opens the routine. */
export function RoutineRow({ routine, onPress, locked = false, inProgress = false }: RoutineRowProps) {
  const colors = useColors();
  const text = routineRowText(routine, { locked, inProgress });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text.accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: routineRow.minHeight,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingHorizontal: routineRow.paddingX,
        paddingVertical: spacing.md,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <View style={{ flex: 1, gap: spacing.snug }}>
        <Text
          numberOfLines={1}
          style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, color: text.variant === "locked" ? colors.iconFaint : colors.ink }}
        >
          {text.name}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.snug }}>
          {text.status ? (
            <>
              <View style={{ width: routineRow.dot, height: routineRow.dot, borderRadius: routineRow.dot / 2, backgroundColor: colors.accent }} />
              <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                {text.status}
              </Text>
            </>
          ) : null}
          <Text
            numeric
            numberOfLines={1}
            style={{
              flexShrink: 1,
              fontSize: fontSize.small,
              lineHeight: lineHeight.subtitle,
              color: text.variant === "locked" ? colors.iconFaint : colors.inkMuted,
            }}
          >
            {text.status ? `· ${text.detail}` : text.detail}
          </Text>
        </View>
      </View>
      {text.variant === "locked" ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Ionicons name="lock-closed-outline" size={size.lockGlyph} color={colors.inkMuted} />
          <ProTag onFill />
        </View>
      ) : null}
      <Ionicons name="chevron-forward" size={size.check} color={colors.iconFaint} />
    </Pressable>
  );
}
