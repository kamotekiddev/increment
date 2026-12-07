import { Pressable } from "react-native";

import { SettingsSwitch, Text } from "@/components";
import { restLabel, stepDefaultRest } from "@/routines";
import { fontFamily, fontSize, letterSpacing, minTouch, opacity, radius, size, useColors } from "@/theme";

import { SettingsRow, SettingsSection } from "./SettingsSection";
import { useDefaultRest, useKeepScreenAwake, useShowPreviousSet } from "./useWorkoutSettings";

/** The − / + buttons are drawn at `size.stepper`; hitSlop takes the touch target to `minTouch`. */
const STEPPER_SLOP = (minTouch - size.stepper) / 2;

const SIGNS = { "-1": "−", "1": "+" } as const;
const WORDS = { "-1": "Decrease", "1": "Increase" } as const;

/**
 * The Workout card of Settings: Default rest (an inline − / + stepper in 15 s steps from 15 s to 10 min, shown
 * as m:ss), Show previous set and Keep screen awake. A change saves at once.
 */
export function WorkoutCard() {
  const colors = useColors();
  const { defaultRestS, setDefaultRest } = useDefaultRest();
  const { showPreviousSet, setShowPreviousSet } = useShowPreviousSet();
  const { keepScreenAwake, setKeepScreenAwake } = useKeepScreenAwake();

  const stepper = (direction: 1 | -1) => {
    const next = stepDefaultRest(defaultRestS, direction);
    const enabled = next !== defaultRestS;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${WORDS[`${direction}`]} default rest`}
        accessibilityState={{ disabled: !enabled }}
        disabled={!enabled}
        hitSlop={STEPPER_SLOP}
        onPress={() => setDefaultRest(next)}
        style={({ pressed }) => ({
          width: size.stepper,
          height: size.stepper,
          borderRadius: radius.pill,
          backgroundColor: colors.bg,
          alignItems: "center",
          justifyContent: "center",
          opacity: !enabled ? opacity.disabled : pressed ? opacity.pressed : 1,
        })}
      >
        <Text variant="label" style={{ fontSize: fontSize.input, fontFamily: fontFamily.medium }}>
          {SIGNS[`${direction}`]}
        </Text>
      </Pressable>
    );
  };

  return (
    <SettingsSection title="Workout">
      <SettingsRow label="Default rest">
        {stepper(-1)}
        <Text
          variant="label"
          accessibilityLabel={`Default rest ${restLabel(defaultRestS)}`}
          style={{ minWidth: size.stepperValue, textAlign: "center", fontSize: fontSize.body, letterSpacing: letterSpacing.value }}
        >
          {restLabel(defaultRestS)}
        </Text>
        {stepper(1)}
      </SettingsRow>
      <SettingsRow label="Show previous set">
        <SettingsSwitch accessibilityLabel="Show previous set" value={showPreviousSet} onValueChange={setShowPreviousSet} />
      </SettingsRow>
      <SettingsRow label="Keep screen awake">
        <SettingsSwitch accessibilityLabel="Keep screen awake" value={keepScreenAwake} onValueChange={setKeepScreenAwake} />
      </SettingsRow>
    </SettingsSection>
  );
}
