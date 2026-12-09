import { Pressable, View } from "react-native";

import { SettingsSwitch, Text } from "@/components";
import { restLabel, restSpoken, stepDefaultRest } from "@/routines";
import { fontSize, letterSpacing, minTouch, opacity, radius, size, useColors } from "@/theme";

import { SettingsRow, SettingsSection } from "./SettingsSection";
import { useDefaultRest, useKeepScreenAwake, useShowPreviousSet } from "./useWorkoutSettings";

/** The − / + buttons are drawn at `size.stepper`; hitSlop takes the touch target to `minTouch`. */
const STEPPER_SLOP = (minTouch - size.stepper) / 2;

/** The drawn − and +: a 14dp glyph with 2dp bars. */
const GLYPH = 14;
const BAR = 2;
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
          backgroundColor: colors.fill,
          alignItems: "center",
          justifyContent: "center",
          opacity: !enabled ? opacity.disabled : pressed ? opacity.pressed : 1,
        })}
      >
        <View style={{ width: GLYPH, height: GLYPH, alignItems: "center", justifyContent: "center" }}>
          <View style={{ position: "absolute", width: GLYPH, height: BAR, borderRadius: BAR, backgroundColor: colors.ink }} />
          {direction === 1 ? <View style={{ position: "absolute", width: BAR, height: GLYPH, borderRadius: BAR, backgroundColor: colors.ink }} /> : null}
        </View>
      </Pressable>
    );
  };

  return (
    <SettingsSection title="Workout">
      <SettingsRow label="Default rest">
        {stepper(-1)}
        <Text
          numeric
          variant="label"
          accessibilityLabel={`Default rest ${restSpoken(defaultRestS)}`}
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
