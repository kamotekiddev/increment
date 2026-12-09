import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, minTouch, radius, size as sizes, spacing, useColors } from "@/theme";

/** The compact pill is 32 high: vertical hit slop takes each option to `minTouch` (it is already 46 wide). */
const COMPACT_HEIGHT = 32;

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
  tall,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size: "compact" | "wide";
  track: "card" | "sunk";
  accessibilityLabel: string;
  /** A rounded-rectangle track and options (the Settings Weights and Appearance controls) instead of a pill. */
  square?: boolean;
  /** `compact` only: the taller option (Quick start's Weights row draws 38 x 48). */
  tall?: boolean;
}) {
  const colors = useColors();
  const compact = size === "compact";
  const height = tall ? sizes.segmentTall : COMPACT_HEIGHT;
  const slop = Math.max(0, (minTouch - height) / 2);
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: "row",
        backgroundColor: colors[track],
        borderRadius: square ? radius.sm - 2 : compact ? radius.pill : radius.lg,
        padding: square ? 3 : spacing.xs,
        gap: square ? 2 : compact ? 0 : spacing.xs,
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
            hitSlop={compact ? { top: slop, bottom: slop } : undefined}
            onPress={() => onChange(option.value)}
            style={{
              ...(compact ? { width: tall ? sizes.segmentTallWidth : 46, height } : { flex: 1, height: square ? sizes.round - spacing.sm : sizes.round - spacing.xs }),
              borderRadius: square ? radius.sm - 4 : compact ? radius.pill : radius.inset,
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
