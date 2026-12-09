import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, type PressableProps } from "react-native";

import { fontFamily, opacity, train, useColors } from "@/theme";
import { Text } from "./Text";

type IconName = keyof typeof Ionicons.glyphMap;

/** TabTrigger (asChild) injects press handlers and `isFocused` at runtime. */
export interface TabButtonProps extends PressableProps {
  icon: IconName;
  label: string;
  isFocused?: boolean;
}

/** One tab in the bottom bar: an icon over its label, in the accent when active and muted otherwise. */
export function TabButton({ icon, label, isFocused, ...props }: TabButtonProps) {
  const colors = useColors();
  const color = isFocused ? colors.accent : colors.inkMuted;
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: train.tabItem,
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Ionicons name={icon} size={train.tabIcon} color={color} />
      {/* The bar is a fixed row of five, so its labels scale less than running text (1.3x: "Progress" still fits at 200%). */}
      <Text
        maxFontSizeMultiplier={1.3}
        style={{ color, fontFamily: fontFamily.semibold, fontSize: train.tabLabel, lineHeight: train.tabLabelLine }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}
