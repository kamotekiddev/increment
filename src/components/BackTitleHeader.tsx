import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fontFamily, fontSize, lineHeight, minTouch, opacity, size as sizeTokens, spacing, textStyle, useColors } from "@/theme";

import { Text } from "./Text";

/**
 * The header of a screen opened from Settings (Your data, Automatic backups): a bare back arrow on its own
 * row and the large screen title under it, as drawn on the design canvas.
 */
export function BackTitleHeader({ title, subtitle, onBack }: { title: string; subtitle?: string; onBack?: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.lg }}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={({ pressed }) => ({
            width: minTouch,
            height: minTouch,
            marginLeft: -spacing.md + 2,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? opacity.pressed : 1,
          })}
        >
          <Ionicons name="chevron-back" size={sizeTokens.backIcon} color={colors.ink} />
        </Pressable>
      ) : (
        <View style={{ height: minTouch }} />
      )}
      <Text
        accessibilityRole="header"
        style={[textStyle.screenTitle, { fontFamily: fontFamily.bold, marginTop: spacing.md, paddingHorizontal: 2 }]}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text tone="muted" style={{ marginTop: spacing.snug, paddingHorizontal: 2, fontSize: fontSize.body, lineHeight: lineHeight.body }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
