import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo, useState, type ReactNode } from "react";
import { Pressable, SectionList, TextInput, View } from "react-native";

import { Button, CHIP_SLOP, ChipRow, Text } from "@/components";
import { clearButtonVisible } from "@/components/chipRowItems";
import { pickerSections } from "@/routines/pickerGroups";
import { fontFamily, fontSize, libraryPage, lineHeight, minTouch, opacity, radius, routinePage, size, spacing, train, useColors } from "@/theme";

import { createRowLabel, createRowName, emptyMessage, exerciseRowLabel, isFiltering, NO_FILTERS, resultCount, routineCountLabel, toggleChip } from "./browseState";
import { didYouMean } from "./didYouMean";
import { exerciseMeta } from "./exerciseMeta";
import { useSaveButtonKind } from "./useSaveButtonKind";
import { filterExercises, type ExerciseFilter } from "./filterExercises";
import type { LibraryExercise } from "./exerciseQueries";
import { capitalise, MUSCLE_GROUPS } from "./muscleGroups";

export interface ExerciseBrowserProps {
  exercises: LibraryExercise[];
  /** What happens when a row (or a suggestion) is tapped. */
  onSelect: (exercise: LibraryExercise) => void;
  /** How many routines each exercise is in (the trailing "2 routines"). */
  routineCounts: ReadonlyMap<number, number>;
  /** Opens New exercise with this name ("" for none). */
  onCreate: (name: string) => void;
  /** The title row, scrolling with the list. */
  topBar: ReactNode;
}

/** The Library: search, muscle chips, then the exercises in a white card per muscle group; or the no-match card with Create and "Did you mean". */
export function ExerciseBrowser({ exercises, onSelect, routineCounts, onCreate, topBar }: ExerciseBrowserProps) {
  const colors = useColors();
  const [filter, setFilter] = useState<ExerciseFilter>(NO_FILTERS);
  // A lifter with Pro sees no Pro tag; a free lifter can open New exercise but its Save is Unlock Pro.
  const showProTag = useSaveButtonKind() === "unlock";

  const visible = useMemo(() => filterExercises(exercises, filter), [exercises, filter]);
  // With a chip set the list is that one group (an exercise can match it by a secondary muscle); otherwise one card per main muscle group.
  const sections = useMemo(
    () => (filter.group ? (visible.length > 0 ? [{ title: filter.group as string, data: visible }] : []) : pickerSections(visible, "").map((s) => ({ title: s.title, data: s.items }))),
    [visible, filter.group],
  );
  const createName = createRowName(filter);
  const suggestions = useMemo(() => (visible.length === 0 ? didYouMean(filterExercises(exercises, { search: "", group: filter.group }), filter.search) : []), [exercises, filter.search, filter.group, visible.length]);

  const header = (
    <View>
      {topBar}
      <SearchField value={filter.search} onChange={(search) => setFilter({ ...filter, search })} />
      <View style={{ marginHorizontal: -routinePage.side, marginTop: spacing.md - CHIP_SLOP }}>
        <ChipRow
          label="Muscle group"
          inset={routinePage.side}
          options={MUSCLE_GROUPS}
          active={filter.group}
          onToggle={(group) => setFilter({ ...filter, group: toggleChip(filter.group, group) })}
          onClear={() => setFilter({ ...filter, group: null })}
        />
      </View>
      {isFiltering(filter) && visible.length > 0 ? (
        <Text tone="muted" style={{ marginTop: spacing.md - CHIP_SLOP, marginHorizontal: 2, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
          {resultCount(visible.length)}
        </Text>
      ) : null}
    </View>
  );

  const empty =
    exercises.length === 0 ? undefined : (
      <View>
        <View style={{ marginTop: spacing.xl - 4 - CHIP_SLOP, paddingVertical: spacing.xl - 4, paddingHorizontal: spacing.lg, gap: 6, borderRadius: radius.panel, backgroundColor: colors.card }}>
          <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.title, lineHeight: libraryPage.emptyTitleLine, letterSpacing: -0.4 }}>
            {emptyMessage(filter)}
          </Text>
          <Text tone="muted" style={{ fontSize: fontSize.label, lineHeight: lineHeight.body }}>
            {createName ? "Add it as your own exercise and use it in any routine." : "Check the spelling, or clear the filters."}
          </Text>
          {createName ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showProTag ? `${createRowLabel(createName)}, Pro` : createRowLabel(createName)}
              onPress={() => onCreate(createName)}
              style={({ pressed }) => ({
                marginTop: spacing.md,
                minHeight: train.sheetButton,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                paddingHorizontal: spacing.lg,
                borderRadius: radius.button,
                backgroundColor: colors.accent,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <Text tone="onAccent" style={{ flexShrink: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.lead }}>
                {createRowLabel(createName)}
              </Text>
              {showProTag ? (
                <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: colors.onAccentTint }}>
                  <Text tone="onAccent" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.caption }}>
                    Pro
                  </Text>
                </View>
              ) : null}
            </Pressable>
          ) : null}
          {filter.group ? (
            <View style={{ marginTop: spacing.sm }}>
              <Button label="Clear filters" variant="outlined" stretch onPress={() => setFilter(NO_FILTERS)} />
            </View>
          ) : null}
        </View>
        {suggestions.length > 0 ? (
          <View>
            <Text tone="muted" accessibilityRole="header" style={{ marginTop: 22, marginBottom: spacing.sm, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
              Did you mean
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.snug }}>
              {suggestions.map((exercise) => (
                <Pressable
                  key={exercise.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Did you mean ${exercise.name}`}
                  onPress={() => onSelect(exercise)}
                  hitSlop={(minTouch - size.chip) / 2}
                  style={({ pressed }) => ({ height: size.chip, justifyContent: "center", paddingHorizontal: spacing.md + 2, borderRadius: radius.pill, backgroundColor: colors.card, opacity: pressed ? opacity.pressed : 1 })}
                >
                  <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>{exercise.name}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => String(item.id)}
      keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false}
      contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: spacing.xxl * 3 }}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      renderSectionHeader={({ section }) => (
        <Text
          tone="muted"
          accessibilityRole="header"
          style={{ marginTop: 14, marginBottom: spacing.snug, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
        >
          {section.title}
        </Text>
      )}
      renderItem={({ item, index, section }) => {
        const routines = routineCounts.get(item.id) ?? 0;
        const first = index === 0;
        const last = index === section.data.length - 1;
        return (
          <View
            style={{
              paddingLeft: routinePage.side,
              paddingRight: 14,
              backgroundColor: colors.card,
              borderTopLeftRadius: first ? radius.panel : 0,
              borderTopRightRadius: first ? radius.panel : 0,
              borderBottomLeftRadius: last ? radius.panel : 0,
              borderBottomRightRadius: last ? radius.panel : 0,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={exerciseRowLabel({ name: item.name, meta: exerciseMeta(item), routines, added: false })}
              onPress={() => onSelect(item)}
              style={({ pressed }) => ({
                minHeight: 56,
                paddingVertical: 8,
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                borderTopWidth: first ? 0 : 1,
                borderTopColor: colors.hairline,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{item.name}</Text>
                <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                  {capitalise(item.equipment)}
                </Text>
              </View>
              {routines > 0 ? (
                <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                  {routineCountLabel(routines)}
                </Text>
              ) : null}
              <Ionicons name="chevron-forward" size={16} color={colors.iconFaint} />
            </Pressable>
          </View>
        );
      }}
    />
  );
}

/** The white search box with a search icon, an accent ring while focused, and a clear button. */
function SearchField({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={{
        marginTop: spacing.lg,
        minHeight: routinePage.searchHeight,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingLeft: 14,
        paddingRight: value.length > 0 ? spacing.xs : 14,
        borderRadius: radius.panel,
        borderWidth: 1.5,
        borderColor: focused ? colors.accent : "transparent",
        backgroundColor: colors.card,
      }}
    >
      <Ionicons name="search" size={18} color={colors.iconFaint} />
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search exercises"
        placeholderTextColor={colors.inkMuted}
        accessibilityLabel="Search exercises"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={{ flex: 1, minWidth: 0, alignSelf: "stretch", color: colors.ink, fontFamily: fontFamily.regular, fontSize: fontSize.body }}
      />
      {clearButtonVisible(value) ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChange("")} hitSlop={2} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="close-circle" size={18} color={colors.iconFaint} />
        </Pressable>
      ) : null}
    </View>
  );
}
