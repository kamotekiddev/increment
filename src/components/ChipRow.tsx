import { Pressable, ScrollView } from "react-native";

import { fontFamily, minTouch, radius, size, spacing, useColors } from "@/theme";
import { ALL_KEY, chipRowItems } from "./chipRowItems";
import { Text } from "./Text";

export interface ChipRowProps<T extends string> {
  options: readonly T[];
  /** The one active chip, or null. */
  active: T | null;
  onToggle: (option: T) => void;
  /** Clears the active chip; renders an "All" chip first, active when no chip is. */
  onClear?: () => void;
  /** Spoken label for the row, e.g. "Muscle". */
  label: string;
  /** The space before the first chip and after the last (default 16). */
  inset?: number;
}

/** Touch padding that lifts the 38 dp chip to the 44 dp minimum target. */
const CHIP_SLOP = (minTouch - size.chip) / 2;

/** The shared chip row: 38 dp pills in a sideways scroll (no scrollbar, 16 dp end padding); the selected chip is accent-filled and announced as selected. */
export function ChipRow<T extends string>({ options, active, onToggle, onClear, label, inset = spacing.lg }: ChipRowProps<T>) {
  const items = chipRowItems(options, active, onClear !== undefined);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel={label}
      contentContainerStyle={{ paddingHorizontal: inset, paddingVertical: CHIP_SLOP, gap: spacing.sm }}
    >
      {items.map((item) => (
        <Chip
          key={item.key}
          label={item.label}
          selected={item.selected}
          onPress={() => (item.key === ALL_KEY ? onClear?.() : onToggle(item.key as T))}
        />
      ))}
    </ScrollView>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      hitSlop={CHIP_SLOP}
      style={{
        height: size.chip,
        justifyContent: "center",
        paddingHorizontal: spacing.lg,
        borderRadius: radius.pill,
        backgroundColor: selected ? colors.accent : colors.card,
      }}
    >
      <Text
        variant="label"
        tone={selected ? "onAccent" : "soft"}
        style={{ fontFamily: selected ? fontFamily.semibold : fontFamily.medium }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
