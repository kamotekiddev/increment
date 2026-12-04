import type { ComponentProps } from "react";
import { View, useWindowDimensions } from "react-native";

import { Button, Text } from "@/components";
import { fontFamily, fontSize, spacing } from "@/theme";

/** An empty Today (no routine, or no training days): centred text and one full-width button, with no card around them. */
export function EmptyToday({
  title,
  body,
  action,
  icon,
  onAction,
}: {
  title: string;
  body: string;
  action: string;
  icon?: ComponentProps<typeof Button>["icon"];
  onAction: () => void;
}) {
  const { height } = useWindowDimensions();
  return (
    <View style={{ minHeight: height * 0.4, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.md }}>
      <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.screen, lineHeight: 30, letterSpacing: -0.7, textAlign: "center" }}>
        {title}
      </Text>
      <Text tone="muted" style={{ marginTop: spacing.sm, textAlign: "center", lineHeight: 23 }}>
        {body}
      </Text>
      <View style={{ alignSelf: "stretch", marginTop: spacing.xl + spacing.xs }}>
        <Button label={action} icon={icon} large onPress={onAction} />
      </View>
    </View>
  );
}
