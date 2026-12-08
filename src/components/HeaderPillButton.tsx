import { useState } from "react";
import { Pressable, View } from "react-native";

import {
  fontFamily,
  fontSize,
  headerPill,
  opacity,
  radius,
  spacing,
  useColors,
} from "@/theme";
import { useIsPro } from "@/pro";
import { proActionLabel } from "./proTag";
import { ProTag } from "./Tag";
import { Text } from "./Text";

export interface HeaderPillButtonProps {
  label: string;
  onPress: () => void;
  /** Shows the grey Pro tag for a free lifter and adds ", a Pro feature" to the spoken label. */
  pro?: boolean;
  /** Spoken label when the visible one is short ("Finish" says "Finish workout"). A Pro suffix still applies. */
  accessibilityLabel?: string;
}

/** Text-only header button (white fill, accent label): 34dp visible inside a 44dp touch area, with an optional trailing Pro tag. */
export function HeaderPillButton({
  label,
  onPress,
  pro = false,
  accessibilityLabel,
}: HeaderPillButtonProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const isPro = useIsPro();
  const base = accessibilityLabel ?? label;
  const spoken = pro ? proActionLabel(base, isPro) : base;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => ({
        height: headerPill.targetHeight,
        justifyContent: "center",
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <View
        style={{
          height: headerPill.height,
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.snug,
          paddingLeft: spacing.md + 2,
          paddingRight: pro && !isPro ? headerPill.tagInset : spacing.md + 2,
          borderRadius: radius.sm,
          backgroundColor: colors.card,
          borderWidth: focused ? 2 : 0,
          borderColor: colors.ink,
        }}
      >
        <Text
          tone="accent"
          style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.label }}
        >
          {label}
        </Text>
        {pro ? <ProTag onFill /> : null}
      </View>
    </Pressable>
  );
}
