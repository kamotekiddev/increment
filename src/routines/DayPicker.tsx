import { useEffect, useRef } from "react";
import { Pressable, View } from "react-native";

import { dayPickerCue } from "@/a11y/stateCues";
import { Text } from "@/components";
import { haptic } from "@/haptics";
import { fontFamily, fontSize, opacity, routinePage, useColors } from "@/theme";

import { DAY_LABELS, DISPLAY_ORDER, dayName, isDaySet } from "./routineDays";

const TAP_WINDOW_MS = 1000;

export interface DayPickerProps {
  /** Days bitmask, Monday = bit 0. */
  value: number;
  onToggle: (index: number) => void;
  /** Dims the buttons and ignores taps (the routine is locked). */
  disabled?: boolean;
}

/** Seven day buttons in a row, Sunday first (Sun Mon Tue …), 44 pt tall with a small corner. Selected days use the accent fill. */
export function DayPicker({ value, onToggle, disabled }: DayPickerProps) {
  const colors = useColors();
  // The day last tapped and whether it was on, so the tick waits for the parent to actually apply the toggle.
  const tapped = useRef<{ index: number; wasOn: boolean; at: number } | null>(null);
  useEffect(() => {
    const t = tapped.current;
    tapped.current = null;
    // A refused toggle never changes `value`, so a later unrelated change must not count as that tap.
    if (t && Date.now() - t.at < TAP_WINDOW_MS && isDaySet(value, t.index) !== t.wasOn) haptic("choiceChanged");
  }, [value]);
  return (
    <View role="group" accessibilityLabel="Repeat on" style={{ flexDirection: "row", gap: routinePage.dayGap, opacity: disabled ? opacity.disabled : 1 }}>
      {DISPLAY_ORDER.map((index) => {
        const label = DAY_LABELS[index];
        const on = isDaySet(value, index);
        return (
          <Pressable
            key={label}
            accessibilityRole="checkbox"
            accessibilityLabel={dayName(index)}
            accessibilityState={{ checked: on, disabled: !!disabled }}
            disabled={disabled}
            onPress={() => {
              tapped.current = { index, wasOn: on, at: Date.now() };
              onToggle(index);
            }}
            style={{
              flex: 1,
              height: routinePage.dayHeight,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: routinePage.dayRadius,
              backgroundColor: on ? colors.accent : colors.fill,
            }}
          >
            <Text
              tone={on ? "onAccent" : "soft"}
              style={{
                fontFamily: fontFamily.semibold,
                fontSize: fontSize.caption,
                textDecorationLine: dayPickerCue(on).underline ? "underline" : "none",
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
