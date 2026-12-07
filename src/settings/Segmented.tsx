import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, minTouch, radius, size as sizes, spacing, useColors } from "@/theme";

/** The compact pill is 32 high: vertical hit slop takes each option to `minTouch` (it is already 46 wide). */
const COMPACT_HEIGHT = 32;
const COMPACT_SLOP = { top: (minTouch - COMPACT_HEIGHT) / 2, bottom: (minTouch - COMPACT_HEIGHT) / 2 } as const;

export interface SegmentedOption<T extends string> {
  value: T;
  /** The option's name: shown on `wide`, and read out on both sizes. */
  label: string;
  /** Shown instead of `label` on `compact` (the "kg | lb" pill). */
  short?: string;
}

/**
 * A radio group drawn as a segmented control: the selected option is an accent pill.
 * `compact` is a small pill; `wide` fills the row. `track` is the colour behind the options.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size,
  track,
  accessibilityLabel,
  square,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size: "compact" | "wide";
  track: "card" | "sunk";
  accessibilityLabel: string;
  /** `compact` only: a rounded-rectangle track and options (the Settings Weights control) instead of a pill. */
  square?: boolean;
}) {
  const colors = useColors();
  const compact = size === "compact";
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: "row",
        backgroundColor: colors[track],
        borderRadius: compact ? (square ? radius.sm - 2 : radius.pill) : radius.lg,
        padding: square ? 3 : spacing.xs,
        gap: compact ? (square ? 2 : 0) : spacing.xs,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            hitSlop={compact ? COMPACT_SLOP : undefined}
            onPress={() => onChange(option.value)}
            style={{
              ...(compact ? { width: 46, height: COMPACT_HEIGHT } : { flex: 1, height: sizes.round - spacing.xs }),
              borderRadius: compact ? (square ? radius.sm - 4 : radius.pill) : radius.inset,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: selected ? colors.accent : "transparent",
            }}
          >
            <Text
              variant="label"
              tone={selected ? "onAccent" : "muted"}
              style={{ fontSize: compact ? fontSize.small : fontSize.body, fontFamily: selected ? fontFamily.semibold : fontFamily.medium }}
            >
              {compact ? (option.short ?? option.label) : option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
