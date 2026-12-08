import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { BottomSheet, ChipRow, Input, Text } from "@/components";
import { haptic } from "@/haptics";
import { equipmentIcon } from "@/library/exerciseMeta";
import { fontFamily, minTouch, opacity, radius, routinePage, size, spacing, useColors } from "@/theme";

import { filterPicker, showsSearch } from "./pickerFilter";
import { pickStore } from "./pickStore";
import { progressChips } from "./progressChips";
import { pickerExercises, type PickerExercise } from "./progressQueries";

/** Tallest the list grows inside the sheet before it scrolls. */
const LIST_MAX_HEIGHT = 420;

function EquipmentTile({ equipment }: { equipment: string }) {
  const colors = useColors();
  return (
    <View style={{ width: size.tile, height: size.tile, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", backgroundColor: colors.sunk }}>
      <MaterialCommunityIcons name={equipmentIcon(equipment)} size={size.icon} color={colors.ink} />
    </View>
  );
}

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
 * view). A chip switches Progress in place; the search button opens the Choose exercise sheet with every exercise.
 */
export function ExercisePicker({ exerciseId, name, exercises }: { exerciseId: number; name: string; exercises: PickerExercise[] }) {
  const [list, setList] = useState<PickerExercise[] | null>(null);
  const [query, setQuery] = useState("");
  const colors = useColors();

  const open = () => {
    setQuery("");
    setList(pickerExercises());
  };
  const close = () => setList(null);
  const choose = (id: number) => {
    if (id !== exerciseId) haptic("choiceChanged");
    pickStore.getState().pick(id);
    close();
  };
  const shown = list ? filterPicker(list, query) : [];
  // The selected exercise may be missing from the list (its name is then all we know).
  const chips = progressChips(exercises, exerciseId);
  const chipList = chips.some((c) => c.exerciseId === exerciseId) ? chips : [...chips, { exerciseId, name, selected: true }];
  const idByName = new Map(chipList.map((c) => [c.name, c.exerciseId]));

  return (
    <>
      <View style={{ marginHorizontal: -routinePage.side }}>
        <ChipRow
          label="Exercise"
          inset={routinePage.side}
          options={chipList.map((c) => c.name)}
          active={name}
          onToggle={(chipName) => {
            const id = idByName.get(chipName);
            if (id !== undefined && id !== exerciseId) {
              haptic("choiceChanged");
              pickStore.getState().pick(id);
            }
          }}
          leading={<SearchButton onPress={open} />}
        />
      </View>
      <BottomSheet visible={list !== null} onDismiss={close}>
        <Text variant="title">Choose exercise</Text>
        {list && showsSearch(list) ? (
          <Input value={query} onChangeText={setQuery} placeholder="Search exercises" autoCorrect={false} clearButtonMode="while-editing" />
        ) : null}
        <ScrollView style={{ maxHeight: LIST_MAX_HEIGHT }} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
          {shown.map((e) => (
            <Pressable
              key={e.exerciseId}
              accessibilityRole="button"
              accessibilityState={{ selected: e.exerciseId === exerciseId }}
              onPress={() => choose(e.exerciseId)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                minHeight: minTouch,
                paddingVertical: spacing.sm,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <EquipmentTile equipment={e.equipment} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ fontFamily: fontFamily.semibold }}>
                  {e.name}
                </Text>
                <Text tone="muted" variant="caption">
                  {e.lastDoneLabel ?? "Not done yet"}
                </Text>
              </View>
              {e.exerciseId === exerciseId ? <Ionicons name="checkmark" size={22} color={colors.accent} /> : null}
            </Pressable>
          ))}
          {list && shown.length === 0 ? <Text tone="muted">No exercises match.</Text> : null}
        </ScrollView>
      </BottomSheet>
    </>
  );
}
