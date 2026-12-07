import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { spacing, useColors } from "@/theme";

/** The action area at the bottom of a screen (Export, Restore, Backup ready): a bar on the page colour under the scrolling content, the main button first. It sits in the layout, so content is never hidden behind it. */
export function BottomBar({ children }: { children: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: colors.bg,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm,
        gap: spacing.snug,
      }}
    >
      {children}
    </View>
  );
}
