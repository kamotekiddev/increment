import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, type PressableProps } from "react-native";

import { fontSize, minTouch, opacity, radius, size, spacing, train, useColors } from "@/theme";
import { Text } from "./Text";

export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  label: string;
  /**
   * Primary is the one loud accent block on a screen; secondary is white; danger is the red
   * destructive action; dashed is the dashed "add" action; outlined is white with a solid border
   * (the quieter of two choices); dangerText is white with red text (a destructive choice that
   * is not the main action); text is a bare soft-ink label with no fill or border (Cancel under a sheet's main button).
   */
  variant?: "primary" | "secondary" | "danger" | "dangerText" | "dashed" | "outlined" | "text";
  /** Stretches to the full width and uses the taller 50 pt height of the main screen action (48 pt for secondary). */
  large?: boolean;
  /** Sets the label at 16 pt, the size of a screen's pinned buttons on the canvas (Your data, Backup ready, Restore). */
  lead?: boolean;
  /** Stretches to the full width at 52 pt: the secondary buttons under a large one in a sheet. With `large` it is the pinned 52 pt button of an onboarding screen. */
  stretch?: boolean;
  /** An icon shown before the label. */
  icon?: ComponentProps<typeof Ionicons>["name"];
}

export function Button({ label, variant = "primary", large = false, stretch = false, lead = false, icon, disabled, ...rest }: ButtonProps) {
  const colors = useColors();
  const filled = variant === "primary" || variant === "danger";
  const background =
    variant === "primary"
      ? colors.accent
      : variant === "danger"
        ? colors.dangerFill
        : variant === "secondary" || variant === "outlined" || variant === "dangerText"
          ? colors.card
          : "transparent";
  const fullWidth = large || stretch;
  const height = variant === "text" ? size.textButton : large && stretch ? size.buttonOnboarding : large ? (variant === "secondary" ? size.buttonLargeSecondary : size.buttonLarge) : stretch ? train.sheetButton : minTouch;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      {...rest}
      style={({ pressed }) => ({
        minHeight: height,
        alignSelf: fullWidth ? "stretch" : "flex-start",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.sm,
        paddingHorizontal: spacing.xxl,
        paddingVertical: spacing.md,
        borderRadius: radius.button,
        backgroundColor: background,
        borderWidth: variant === "dashed" ? 1.5 : variant === "outlined" ? 2 : variant === "secondary" ? 1 : 0,
        borderStyle: variant === "dashed" ? "dashed" : "solid",
        borderColor: variant === "outlined" ? colors.lineStrong : variant === "secondary" ? colors.line : colors.iconFaint,
        opacity: disabled ? opacity.disabled : pressed ? opacity.pressed : 1,
      })}
    >
      {icon ? <Ionicons name={icon} size={size.icon} color={variant === "danger" ? colors.onDanger : filled ? colors.onAccent : colors.ink} /> : null}
      <Text
        variant="label"
        tone={variant === "danger" ? "onDanger" : filled ? "onAccent" : variant === "dangerText" ? "danger" : variant === "text" ? "soft" : "ink"}
        style={variant === "text" ? { fontSize: fontSize.body } : large ? { fontSize: fontSize.action } : lead ? { fontSize: fontSize.lead } : undefined}
      >
        {label}
      </Text>
    </Pressable>
  );
}
