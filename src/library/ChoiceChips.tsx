import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, libraryPage, lineHeight, minTouch, radius, spacing, useColors } from "@/theme";

export interface ChoiceChipsProps<T extends string> {
  /** The field label above the chips, also spoken for the group. */
  label: string;
  options: readonly { label: string; value: T }[];
  value: T | null;
  onChange: (value: T) => void;
  /** Chips that can't be picked: dimmed and disabled (Edit exercise: Bodyweight once the exercise is used). */
  disabledValues?: readonly T[];
  /** A small note under the chips, e.g. why some are disabled. */
  note?: string;
}

/** The chip's height; hitSlop takes its target to `minTouch`. */
const CHIP_HEIGHT = libraryPage.chipHeight;
const CHIP_SLOP = (minTouch - CHIP_HEIGHT) / 2;

/** A wrapping single-choice chip group, drawn as a row of the form card (Main muscle, Equipment). The chosen chip is accent-filled. */
export function ChoiceChips<T extends string>({ label, options, value, onChange, disabledValues = [], note }: ChoiceChipsProps<T>) {
  const colors = useColors();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
        {label}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.snug }}>
        {options.map((option) => {
          const selected = option.value === value;
          const disabled = disabledValues.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled }}
              disabled={disabled}
              hitSlop={CHIP_SLOP}
              onPress={() => onChange(option.value)}
              style={{
                minHeight: CHIP_HEIGHT,
                justifyContent: "center",
                paddingHorizontal: spacing.md,
                borderRadius: radius.pill,
                backgroundColor: selected ? colors.accent : colors.bg,
                opacity: disabled ? 0.4 : 1,
              }}
            >
              <Text tone={selected ? "onAccent" : "soft"} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {note ? (
        <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.detail }}>
          {note}
        </Text>
      ) : null}
    </View>
  );
}
