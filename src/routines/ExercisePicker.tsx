import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo, useState } from "react";
import { Pressable, SectionList, TextInput, View } from "react-native";

import { Text } from "@/components";
import type { LibraryExercise } from "@/library/exerciseQueries";
import { capitalise } from "@/library/muscleGroups";
import { fontFamily, fontSize, lineHeight, minTouch, opacity, radius, routinePage, spacing, useColors } from "@/theme";

import { pickerSections } from "./pickerGroups";

export interface ExercisePickerProps {
  exercises: readonly LibraryExercise[];
  /** Library exercise ids already in the routine: shown "Added", and tapping them removes them. */
  addedIds: ReadonlySet<number>;
  onAdd: (exercise: LibraryExercise) => void;
  onRemove: (exercise: LibraryExercise) => void;
  /** "+ Create your own", with what is typed in the search box. */
  onCreate: (search: string) => void;
  /** Room under the last row for the pinned Done button. */
  bottomInset: number;
}

/** The routine picker: a search box, then the exercises in a white card per muscle group, each with a plus or "Added". */
export function ExercisePicker({ exercises, addedIds, onAdd, onRemove, onCreate, bottomInset }: ExercisePickerProps) {
  const colors = useColors();
  const [search, setSearch] = useState("");
  const sections = useMemo(() => pickerSections(exercises, search).map((s) => ({ title: s.title, data: s.items })), [exercises, search]);
  const searchBox = (
    <View
      style={{
        marginTop: spacing.lg,
        height: routinePage.searchHeight,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingHorizontal: 14,
        borderRadius: radius.panel,
        backgroundColor: colors.card,
      }}
    >
      <Ionicons name="search" size={18} color={colors.iconFaint} />
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search exercises"
        placeholderTextColor={colors.iconFaint}
        accessibilityLabel="Search exercises"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={{ flex: 1, minWidth: 0, color: colors.ink, fontFamily: fontFamily.regular, fontSize: fontSize.body }}
      />
      {search.length > 0 ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearch("")} hitSlop={spacing.sm}>
          <Ionicons name="close-circle" size={18} color={colors.iconFaint} />
        </Pressable>
      ) : null}
    </View>
  );
  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => String(item.id)}
      keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false}
      contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: bottomInset }}
      ListHeaderComponent={searchBox}
      ListEmptyComponent={
        search.trim() === "" ? undefined : (
          <Text tone="muted" style={{ marginTop: spacing.xl, textAlign: "center" }}>
            {`No exercise matches “${search.trim()}”.`}
          </Text>
        )
      }
      ListFooterComponent={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create your own exercise, Pro"
          onPress={() => onCreate(search)}
          style={{ alignSelf: "flex-start", minHeight: minTouch, flexDirection: "row", alignItems: "center", gap: spacing.snug, paddingHorizontal: 2, marginTop: spacing.sm }}
        >
          <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.label }}>
            + Create your own
          </Text>
          <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: colors.accentTint }}>
            <Text tone="accent" style={{ fontSize: routinePage.tagText, lineHeight: routinePage.tagLine }}>
              Pro
            </Text>
          </View>
        </Pressable>
      }
      renderSectionHeader={({ section }) => (
        <Text
          tone="muted"
          accessibilityRole="header"
          style={{ marginTop: spacing.lg, marginBottom: spacing.sm, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
        >
          {section.title}
        </Text>
      )}
      renderItem={({ item, index, section }) => {
        const added = addedIds.has(item.id);
        const equipment = capitalise(item.equipment);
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
              accessibilityLabel={`${added ? "Remove" : "Add"} ${item.name}, ${equipment}`}
              accessibilityState={{ selected: added }}
              onPress={() => (added ? onRemove(item) : onAdd(item))}
              style={({ pressed }) => ({
                minHeight: 56,
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                borderTopWidth: first ? 0 : 1,
                borderTopColor: colors.line,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{item.name}</Text>
                <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                  {equipment}
                </Text>
              </View>
              {added ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
                  <Ionicons name="checkmark" size={16} color={colors.accent} />
                  <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
                    Added
                  </Text>
                </View>
              ) : (
                <View style={{ width: routinePage.addButton, height: routinePage.addButton, borderRadius: routinePage.addButton / 2, borderWidth: 1.5, borderColor: colors.accent, alignItems: "center", justifyContent: "center" }}>
                  <Ionicons name="add" size={18} color={colors.accent} />
                </View>
              )}
            </Pressable>
          </View>
        );
      }}
    />
  );
}
