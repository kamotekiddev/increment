import type { ComponentProps } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { fontFamily, fontSize, lineHeight, opacity, progressPage, radius, size, spacing, useColors } from "@/theme";
import { Text } from "./Text";

/** A white row that opens another screen: a semibold label, an optional muted line under it and a forward chevron. */
export function NavigationRow({
  label,
  detail,
  icon,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  /** A muted line under the label ("Last workout Thu, 12 Nov"). */
  detail?: string;
  /** An Ionicons name for the 36dp grey rounded-square icon on the left. */
  icon?: ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  /** Spoken label; the label and detail by default. */
  accessibilityLabel?: string;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (detail ? `${label}, ${detail}` : label)}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        minHeight: progressPage.recordRow,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.panel,
        backgroundColor: colors.card,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      {icon ? (
        <View
          style={{ width: 36, height: 36, borderRadius: radius.sm, backgroundColor: colors.sunk, alignItems: "center", justifyContent: "center" }}
        >
          <Ionicons name={icon} size={size.check} color={colors.inkMuted} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body }}>{label}</Text>
        {detail ? (
          <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.small }}>
            {detail}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={size.check} color={colors.iconFaint} />
    </Pressable>
  );
}
