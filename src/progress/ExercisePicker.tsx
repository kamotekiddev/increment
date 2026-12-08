import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { CHIP_SLOP, ChipRow } from "@/components";
import { haptic } from "@/haptics";
import { useUnit } from "@/settings/useUnit";
import { minTouch, opacity, radius, routinePage, size, spacing, useColors } from "@/theme";

import { ChooseExerciseSheet } from "./ChooseExerciseSheet";
import type { ChooseExercise } from "./chooseSearch";
import { pickStore } from "./pickStore";
import { progressChips } from "./progressChips";
import { chooseExercises, type PickerExercise } from "./progressQueries";

/** The round 38 dp search button that starts the chip row. */
function SearchButton({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Find an exercise"
      onPress={onPress}
      hitSlop={(minTouch - size.chip) / 2}
      style={({ pressed }) => ({
        width: size.chip,
        height: size.chip,
        borderRadius: radius.pill,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.card,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Ionicons name="search" size={18} color={colors.ink} />
    </Pressable>
  );
}

/**
 * The chip row under the Progress title: a round search button, then up to 5 exercise chips (the selected one always in
 * view). A chip switches Progress in place; the search button opens the Choose exercise sheet with every Library exercise.
 */
export function ExercisePicker({ exerciseId, name, exercises }: { exerciseId: number; name: string; exercises: PickerExercise[] }) {
  const [list, setList] = useState<ChooseExercise[] | null>(null);
  const { unit } = useUnit();

  const open = () => {
    setList(chooseExercises(unit));
  };
  const close = () => setList(null);
  const choose = (id: number) => {
    if (id !== exerciseId) haptic("choiceChanged");
    pickStore.getState().pick(id);
    close();
  };
  // The selected exercise may be missing from the list (its name is then all we know).
  const chips = progressChips(exercises, exerciseId);
  const chipList = chips.some((c) => c.exerciseId === exerciseId) ? chips : [...chips, { exerciseId, name, selected: true }];

  return (
    <>
      <View style={{ marginHorizontal: -routinePage.side, marginTop: spacing.md + 2 - CHIP_SLOP, marginBottom: spacing.md - CHIP_SLOP }}>
        <ChipRow
          label="Exercise"
          inset={routinePage.side}
          options={chipList.map((c) => ({ key: String(c.exerciseId), label: c.name }))}
          active={String(exerciseId)}
          onToggle={(key) => {
            const id = Number(key);
            if (id !== exerciseId) {
              haptic("choiceChanged");
              pickStore.getState().pick(id);
            }
          }}
          leading={<SearchButton onPress={open} />}
        />
      </View>
      <ChooseExerciseSheet
        visible={list !== null}
        exercises={list ?? []}
        currentId={exerciseId}
        onSelect={choose}
        onDismiss={close}
        onCreate={(params) => {
          close();
          router.push({ pathname: "/exercise/new", params });
        }}
      />
    </>
  );
}
