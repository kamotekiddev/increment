import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { fontFamily, fontSize, useColors, type Colors } from "@/theme";

export type TextVariant = "body" | "label" | "caption" | "title" | "heading" | "numeral";
export type TextTone = "ink" | "soft" | "muted" | "accent" | "danger" | "onAccent" | "onDanger";

const variants: Record<TextVariant, { family: string; size: number; letterSpacing?: number }> = {
  body: { family: fontFamily.regular, size: fontSize.body },
  label: { family: fontFamily.semibold, size: fontSize.label },
  caption: { family: fontFamily.regular, size: fontSize.caption },
  title: { family: fontFamily.bold, size: fontSize.title },
  heading: { family: fontFamily.extrabold, size: fontSize.heading, letterSpacing: -0.5 },
  // Large numbers (weights, reps): heavy weight, tight tracking.
  numeral: { family: fontFamily.extrabold, size: fontSize.numeral, letterSpacing: -1 },
};

/**
 * How far the phone's text size may scale each variant. Big type (headings, titles, numerals) stops at 1.5x, so a
 * screen title never outgrows its row; running text stops at 2x, which is the Android maximum and plenty for reading.
 * Without a cap, the iOS accessibility sizes (up to about 3x) push headings under buttons and labels off the screen.
 */
const maxScale: Record<TextVariant, number> = { body: 2, label: 2, caption: 2, title: 1.5, heading: 1.5, numeral: 1.5 };

const tabular = { fontVariant: ["tabular-nums" as const] };

const tones: Record<TextTone, keyof Colors> = {
  ink: "ink",
  soft: "inkSoft",
  muted: "inkMuted",
  accent: "accent",
  danger: "danger",
  onAccent: "onAccent",
  onDanger: "onDanger",
};

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  tone?: TextTone;
  /** Fixed-width digits, so a changing number (a timer, a weight, a count) does not jiggle. Off for copy and titles. */
  numeric?: boolean;
}

export function Text({ variant = "body", tone = "ink", numeric = false, style, ...rest }: TextProps) {
  const colors = useColors();
  const v = variants[variant];
  return (
    <RNText
      maxFontSizeMultiplier={maxScale[variant]}
      {...rest}
      style={[{ color: colors[tones[tone]], fontFamily: v.family, fontSize: v.size, letterSpacing: v.letterSpacing }, numeric || variant === "numeral" ? tabular : null, style]}
    />
  );
}
