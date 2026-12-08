import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable } from "react-native";

import { fontFamily, fontSize, minTouch, opacity, radius, size, spacing, useColors } from "@/theme";

import { Text } from "./Text";

export interface AddRowProps {
  /** "Add exercise", "Add step". Spoken as is. */
  label: string;
  onPress: () => void;
}

/** The last row inside a list card: an accent plus and the label ("Add exercise"). Put it in the card's last `CardRow`. */
export function AddRow({ label, onPress }: AddRowProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => ({
        minHeight: minTouch + spacing.xs,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        borderRadius: radius.sm,
        borderWidth: 2,
        borderColor: focused ? colors.ink : "transparent",
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Ionicons name="add" size={size.icon} color={colors.accent} />
      <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body }}>
        {label}
      </Text>
    </Pressable>
  );
}
