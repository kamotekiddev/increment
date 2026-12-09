import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { BottomSheet, Text } from "@/components";
import { fontFamily, fontSize, opacity, radius, spacing, train, useColors } from "@/theme";

/**
 * The prompt sheets of the Train screens (Finish, All sets done, Discard, Start while one is in
 * progress), as drawn on the canvas: a left-aligned title and text, one full-width button and a
 * text link under it. Other screens keep `PromptSheet`.
 */
export function TrainSheet({
  visible,
  onDismiss,
  title,
  body,
  children,
}: {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  body: string;
  /** A `SheetButton` and a `SheetLink`, top to bottom. */
  children: ReactNode;
}) {
  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      <View style={{ gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.4 }}>
          {title}
        </Text>
        <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: 22 }}>
          {body}
        </Text>
      </View>
      <View style={{ gap: spacing.snug, marginTop: spacing.sm }}>{children}</View>
    </BottomSheet>
  );
}

/** The sheet's one full-width button: accent, or red for a destructive action. */
export function SheetButton({ label, danger = false, onPress }: { label: string; danger?: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: train.sheetButton,
        borderRadius: radius.button,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: danger ? colors.dangerFill : colors.accent,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Text tone={danger ? "onDanger" : "onAccent"} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.lead }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** The text link under the button: "Keep training", "Not yet", or a red "Discard". */
export function SheetLink({ label, danger = false, accessibilityLabel, onPress }: { label: string; danger?: boolean; accessibilityLabel?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: train.sheetLink, alignItems: "center", justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
    >
      <Text tone={danger ? "danger" : "soft"} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body }}>
        {label}
      </Text>
    </Pressable>
  );
}
