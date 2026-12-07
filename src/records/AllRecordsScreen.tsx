import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import { shortDateLabel } from "@/history/historyQueries";
import { ChipRow } from "@/library/ChipRow";
import { MUSCLE_GROUPS, type MuscleGroup } from "@/library/muscleGroups";
import { thousands } from "@/progress/progressQueries";
import { useUnit } from "@/settings/useUnit";
import { fontFamily, fontSize, letterSpacing, lineHeight, opacity, progressPage, radius, routinePage, spacing, useColors } from "@/theme";
import { repsText } from "@/workout/repsText";

import { allRecords, type AllRecords, type AllRecordsExercise } from "./allRecordsQueries";
import type { RecordName } from "./recordsQueries";

interface Line {
  name: RecordName;
  label: string;
  value: string;
  date: string;
}

/** The record lines of one exercise, in display order; a 1-rep max no counted set can give is left out. */
function linesOf(exercise: AllRecordsExercise, unit: string): Line[] {
  const { records } = exercise;
  if (records.loadType === "bodyweight") {
    return [
      { name: "Most reps in a set", label: "Most reps in a set", value: repsText(records.mostRepsInSet.value), date: records.mostRepsInSet.date },
      {
        name: "Most reps in a workout",
        label: "Most reps in a workout",
        value: repsText(records.mostRepsInWorkout.value),
        date: records.mostRepsInWorkout.date,
      },
    ];
  }
  const lines: Line[] = [{ name: "Heaviest set", label: "Heaviest set", value: records.heaviestSet.text, date: records.heaviestSet.date }];
  if (records.estimatedOneRepMax) {
    lines.push({
      name: "1-rep max",
      label: "Est. 1-rep max",
      value: `${thousands(records.estimatedOneRepMax.value)} ${unit}`,
      date: records.estimatedOneRepMax.date,
    });
  }
  lines.push({ name: "Most volume", label: "Most volume", value: `${thousands(records.mostVolume.value)} ${unit}`, date: records.mostVolume.date });
  return lines;
}

/** All records: every trained exercise's Records in one scroll, filterable by muscle group. Read-only. */
export function AllRecordsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { unit } = useUnit();
  const [data, setData] = useState<AllRecords | undefined>(undefined);
  const [group, setGroup] = useState<MuscleGroup | null>(null);
  useFocusEffect(useCallback(() => setData(allRecords(unit)), [unit]));

  const groups = useMemo(
    () => MUSCLE_GROUPS.filter((g) => data?.exercises.some((e) => e.muscleGroup === g)),
    [data],
  );
  // A group with nothing left (after a unit or data refresh) shows everything again.
  const active = group && groups.includes(group) ? group : null;
  const shown = data?.exercises.filter((e) => active === null || e.muscleGroup === active) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + spacing.sm, paddingBottom: spacing.xxl * 2 }}>
        <View style={{ paddingHorizontal: routinePage.side }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to progress"
            onPress={() => router.back()}
            style={({ pressed }) => ({
              width: routinePage.topBar,
              height: routinePage.topBar,
              marginLeft: -10,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? opacity.pressed : 1,
            })}
          >
            <Ionicons name="chevron-back" size={24} color={colors.ink} />
          </Pressable>
          <Text
            accessibilityRole="header"
            style={{ marginTop: spacing.md, paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
          >
            Personal records
          </Text>
        </View>
        {data && data.exercises.length > 0 ? (
          <View>
            <View style={{ marginTop: spacing.sm }}>
              <ChipRow options={groups} active={active} onToggle={setGroup} onClear={() => setGroup(null)} label="Muscle group" inset={routinePage.side} />
            </View>
            <Text
              accessible
              accessibilityLabel={`${data.recordCount} records, ${data.newCount} new`}
              tone="muted"
              style={{ marginTop: spacing.xs, marginHorizontal: routinePage.side + 2, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
            >
              {`${data.recordCount} records`}
              {data.newCount > 0 ? (
                <>
                  {" · "}
                  <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>{`${data.newCount} new`}</Text>
                </>
              ) : null}
            </Text>
            {shown.map((exercise) => (
              <ExerciseCard key={exercise.exerciseId} exercise={exercise} unit={unit} />
            ))}
          </View>
        ) : data ? (
          <Text tone="muted" style={{ marginHorizontal: routinePage.side + 2, marginTop: spacing.xl }}>
            No records yet. Finish a workout and they show up here.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

/** One exercise: its name as a muted section title, then a white list card with a row per record. */
function ExerciseCard({ exercise, unit }: { exercise: AllRecordsExercise; unit: string }) {
  const colors = useColors();
  return (
    <View style={{ marginHorizontal: routinePage.side }}>
      <Text
        tone="muted"
        accessibilityRole="header"
        numberOfLines={1}
        style={{ marginTop: spacing.lg, marginBottom: spacing.sm, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
      >
        {exercise.name}
      </Text>
      <View style={{ paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card }}>
        {linesOf(exercise, unit).map((line, i) => {
          const isNew = exercise.newRecords.includes(line.name);
          return (
            <View
              key={line.name}
              accessible
              accessibilityLabel={[line.label, line.value, shortDateLabel(line.date), isNew ? "new" : null].filter(Boolean).join(", ")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                minHeight: progressPage.allRow,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.line,
              }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{line.label}</Text>
                <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                  {shortDateLabel(line.date)}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ fontFamily: fontFamily.bold, fontSize: fontSize.body, lineHeight: lineHeight.label, letterSpacing: letterSpacing.value }}>{line.value}</Text>
                {isNew ? (
                  <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.caption, lineHeight: lineHeight.caption }}>
                    New
                  </Text>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
