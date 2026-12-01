import { useEffect, useRef } from "react";
import { Pressable, View } from "react-native";

import { dayPickerCue } from "@/a11y/stateCues";
import { Text } from "@/components";
import { haptic } from "@/haptics";
import { fontFamily, opacity, radius, size, useColors } from "@/theme";

import { DAY_LABELS, DISPLAY_ORDER, dayName, isDaySet } from "./routineDays";

export interface DayPickerProps {
  /** Days bitmask, Monday = bit 0. */
  value: number;
  onToggle: (index: number) => void;
  /** Dims the buttons and ignores taps (the routine is locked). */
  disabled?: boolean;
}

/** Seven round day buttons, Sunday first (Sun Mon Tue …), 46 pt tall. Selected days use the accent fill. */
export function DayPicker({ value, onToggle, disabled }: DayPickerProps) {
  const colors = useColors();
  // The day last tapped and whether it was on, so the tick waits for the parent to actually apply the toggle.
  const tapped = useRef<{ index: number; wasOn: boolean } | null>(null);
  useEffect(() => {
    const t = tapped.current;
    if (t && isDaySet(value, t.index) !== t.wasOn) {
      tapped.current = null;
      haptic("choiceChanged");
    }
  }, [value]);
  return (
    <View
      role="group"
      accessibilityLabel="Repeat on"
      style={{ flexDirection: "row", opacity: disabled ? opacity.disabled : 1 }}
    >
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
              tapped.current = { index, wasOn: on };
              onToggle(index);
            }}
            style={{
              flex: 1,
              minHeight: size.day,
              paddingHorizontal: 3,
            }}
          >
            <View
              style={{
                flex: 1,
                minHeight: size.day,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: radius.pill,
                backgroundColor: on ? colors.accent : colors.card,
              }}
            >
              <Text
                variant="label"
                tone={on ? "onAccent" : "muted"}
                style={{ fontFamily: fontFamily.semibold, textDecorationLine: dayPickerCue(on).underline ? "underline" : "none" }}
              >
                {label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
