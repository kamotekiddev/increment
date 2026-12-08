import { useEffect, useRef, type ReactNode } from "react";
import { Pressable, ScrollView, type ScrollViewInstance } from "react-native";

import { fontFamily, minTouch, radius, size, spacing, useColors } from "@/theme";
import { ALL_KEY, chipRowItems, type ChipOption } from "./chipRowItems";
import { Text } from "./Text";

export interface ChipRowProps<T extends string> {
  /** Plain strings (key and label alike), or `{ key, label }` when labels can repeat. */
  options: readonly (T | ChipOption<T>)[];
  /** The key of the one active chip, or null. */
  active: T | null;
  onToggle: (option: T) => void;
  /** Clears the active chip; renders an "All" chip first, active when no chip is. */
  onClear?: () => void;
  /** Spoken label for the row, e.g. "Muscle". */
  label: string;
  /** The space before the first chip and after the last (default 16). */
  inset?: number;
  /** A node before the first chip that scrolls with the row (Progress's round search button). */
  leading?: ReactNode;
}

/** Touch padding that lifts the 38 dp chip to the 44 dp minimum target. */
const CHIP_SLOP = (minTouch - size.chip) / 2;

/** The shared chip row: 38 dp pills in a sideways scroll (no scrollbar, 16 dp end padding); the selected chip is accent-filled, announced as selected and scrolled into view. */
export function ChipRow<T extends string>({ options, active, onToggle, onClear, label, inset = spacing.lg, leading }: ChipRowProps<T>) {
  const items = chipRowItems(options, active, onClear !== undefined);
  const scroll = useRef<ScrollViewInstance>(null);
  const xs = useRef(new Map<string, number>());
  const widths = useRef(new Map<string, number>());
  const viewport = useRef(0);
  const reveal = (key: string) => {
    const x = xs.current.get(key);
    if (x === undefined) return;
    // A chip that already fits in the first screen leaves the row at rest, so the leading button stays in view.
    const w = widths.current.get(key) ?? 0;
    if (viewport.current > 0 && x + w <= viewport.current - inset) {
      scroll.current?.scrollTo({ x: 0, animated: true });
      return;
    }
    scroll.current?.scrollTo({ x: Math.max(0, x - inset), animated: true });
  };
  const selectedKey = items.find((item) => item.selected)?.key;
  useEffect(() => {
    if (selectedKey !== undefined) reveal(selectedKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey]);
  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={(e) => {
        viewport.current = e.nativeEvent.layout.width;
      }}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel={label}
      contentContainerStyle={{ paddingHorizontal: inset, paddingVertical: CHIP_SLOP, gap: spacing.sm, alignItems: "center" }}
    >
      {leading}
      {items.map((item) => (
        <Chip
          key={item.key}
          label={item.label}
          selected={item.selected}
          onLayout={(x, w) => {
            xs.current.set(item.key, x);
            widths.current.set(item.key, w);
            if (item.selected) reveal(item.key);
          }}
          onPress={() => (item.key === ALL_KEY ? onClear?.() : onToggle(item.key as T))}
        />
      ))}
    </ScrollView>
  );
}

function Chip({ label, selected, onPress, onLayout }: { label: string; selected: boolean; onPress: () => void; onLayout: (x: number, width: number) => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      onLayout={(e) => onLayout(e.nativeEvent.layout.x, e.nativeEvent.layout.width)}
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
