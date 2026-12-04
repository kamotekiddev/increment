import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { deck, fontFamily, fontSize, minTouch, opacity, radius, size, spacing, useColors } from "@/theme";

import type { TodayCard } from "./todayState";
import { exerciseCountText, heroCardLabel } from "./todayText";

/**
 * A Today card. A Routine still to do is an accent "hero" with a white Start pill; Done and In
 * progress are white cards with the name in ink and no button. In a carousel the second line adds
 * the card's place ("5 exercises · 1 of 2"). It keeps at least the carousel's card height.
 */
export function RoutineHeroCard({
  card,
  onStart,
  deckPosition,
  onNext,
  width,
}: {
  card: TodayCard;
  onStart: () => void;
  /** Set inside a carousel: read as "Routine N of M". */
  deckPosition?: { position: number; total: number };
  /** Set inside a carousel: the screen reader action that moves to the next Routine. */
  onNext?: () => void;
  /** A fixed width inside a carousel; a single card fills its parent. */
  width?: number;
}) {
  const colors = useColors();
  const live = card.status === "start";
  const detail = deckPosition ? `${exerciseCountText(card.exerciseCount)} · ${deckPosition.position} of ${deckPosition.total}` : exerciseCountText(card.exerciseCount);
  return (
    <View
      style={{
        width,
        minHeight: deck.cardHeight,
        backgroundColor: live ? colors.accent : colors.card,
        borderRadius: radius.panel,
        padding: spacing.xl - spacing.xs,
        gap: spacing.lg,
        justifyContent: "space-between",
      }}
    >
      <View
        accessible
        accessibilityLabel={heroCardLabel(card, deckPosition)}
        accessibilityActions={onNext ? [{ name: "next", label: "Next routine" }] : undefined}
        onAccessibilityAction={onNext}
        style={{ gap: 2 }}
      >
        <Text
          tone={live ? "onAccent" : "ink"}
          numberOfLines={1}
          style={{ fontFamily: fontFamily.bold, fontSize: fontSize.heading, lineHeight: 34, letterSpacing: -0.8 }}
        >
          {card.name}
        </Text>
        <Text tone={live ? "onAccent" : "muted"} style={live ? { opacity: opacity.onAccentSoft } : null}>
          {detail}
        </Text>
      </View>
      {live ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Start ${card.name}`}
          onPress={onStart}
          style={({ pressed }) => ({
            backgroundColor: colors.onAccent,
            borderRadius: radius.sm,
            minHeight: minTouch + 4,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: spacing.sm,
            opacity: pressed ? opacity.pressed : 1,
          })}
        >
          <Ionicons name="play" size={size.check} color={colors.accent} />
          <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.lead }}>
            Start workout
          </Text>
        </Pressable>
      ) : card.status === "done" ? (
        <View accessible accessibilityLabel="Done" style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Ionicons name="checkmark-circle" size={size.icon} color={colors.accent} />
          <Text variant="label" tone="accent">
            Done
          </Text>
        </View>
      ) : (
        <Text variant="label" tone="accent">
          In progress
        </Text>
      )}
    </View>
  );
}
