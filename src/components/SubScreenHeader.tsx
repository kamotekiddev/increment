import Ionicons from "@expo/vector-icons/Ionicons";
import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { chart, fontFamily, fontSize, lineHeight, minTouch, opacity, radius, size as sizeTokens, spacing, useColors } from "@/theme";

import { Text } from "./Text";
import { backButtonLabel, type SubScreenHeaderVariant } from "./headerLabels";

export interface SubScreenHeaderProps {
  title: string;
  /** "back" is the arrow of a screen reached with Back; "close" (✕) is for an editing screen. */
  variant?: SubScreenHeaderVariant;
  /** Where Back goes, for the spoken label ("progress" reads "Back to progress"). */
  backTo?: string;
  /** Spoken in place of `title` when the visible text reads badly aloud. */
  titleLabel?: string;
  /** A muted line under the row (Restore a backup's hint). */
  subtitle?: string;
  /** Leave out for a screen that cannot go back (Backup ready). */
  onBack?: () => void;
  /** A tag right after the title (the Pro tag of New exercise, the Custom tag of Edit exercise). */
  titleTag?: ReactNode;
  /** The right slot: a header pill button or a ⋯ menu. */
  right?: ReactNode;
}

/**
 * The header of a screen reached with a back button: the 44 pt back arrow (or close) and a one-line 24 pt title on one
 * row, with an optional right slot. Long titles shorten with an ellipsis. Tab screens keep their own headers.
 */
export function SubScreenHeader({ title, variant = "back", backTo, titleLabel, subtitle, onBack, titleTag, right }: SubScreenHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.lg }}>
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: minTouch }}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={backButtonLabel(variant, backTo)}
            onPress={onBack}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={({ pressed }) => ({
              width: minTouch,
              height: minTouch,
              marginLeft: -spacing.md + 2,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.pill,
              borderWidth: 2,
              borderColor: focused ? colors.accent : chart.clear,
              opacity: pressed ? opacity.pressed : 1,
            })}
          >
            <Ionicons name={variant === "close" ? "close" : "chevron-back"} size={sizeTokens.backIcon} color={colors.ink} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: spacing.sm, marginLeft: onBack ? spacing.xs : 2 }}>
          <Text
            accessibilityRole="header"
            accessibilityLabel={titleLabel}
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              flexShrink: 1,
              fontFamily: fontFamily.bold,
              fontSize: fontSize.screen,
              lineHeight: lineHeight.screenHeader,
              letterSpacing: -0.7,
            }}
          >
            {title}
          </Text>
          {titleTag}
        </View>
        {right}
      </View>
      {subtitle ? (
        <Text tone="muted" style={{ marginTop: spacing.snug, paddingHorizontal: 2, fontSize: fontSize.body, lineHeight: lineHeight.action }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
