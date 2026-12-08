import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fontSize, lineHeight, size, spacing, useColors } from "@/theme";

import { bottomBarPadding } from "./bottomBarLayout";
import { Text } from "./Text";

/**
 * The action area pinned at the bottom of a screen: a white bar with a hairline on top, under the scrolling content, the
 * main button first. It sits in the layout, so content is never hidden behind it. The destructive variant takes a
 * `warning` that sits directly above the (red) main button with a red icon.
 */
export function BottomBar({ children, warning }: { children: ReactNode; warning?: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.line,
        ...bottomBarPadding(insets.bottom),
        gap: spacing.snug,
      }}
    >
      {warning ? (
        <View style={{ flexDirection: "row", gap: spacing.sm + 2, alignItems: "flex-start", marginBottom: spacing.snug }}>
          <Ionicons name="alert-circle" size={size.icon} color={colors.danger} />
          <Text tone="soft" style={{ flex: 1, fontSize: fontSize.small, lineHeight: lineHeight.small }}>
            {warning}
          </Text>
        </View>
      ) : null}
      {children}
    </View>
  );
}
