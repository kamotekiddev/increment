import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";

import { CHIP_SLOP, ChipRow, SubScreenHeader, Text } from "@/components";
import { MUSCLE_GROUPS, type MuscleGroup } from "@/library/muscleGroups";
import { useUnit } from "@/settings/useUnit";
import { fontFamily, fontSize, lineHeight, radius, routinePage, spacing, useColors } from "@/theme";

import { allRecords, type AllRecords, type AllRecordsExercise } from "./allRecordsQueries";
import { RecordListRow } from "./RecordListRow";

/** All records: every trained exercise's Records in one scroll, filterable by muscle group. Read-only. */
export function AllRecordsScreen() {
  const colors = useColors();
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
      <SubScreenHeader title="Personal records" backTo="progress" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl * 2 }}>
        {data && data.exercises.length > 0 ? (
          <View>
            <View style={{ marginTop: spacing.md + 2 - CHIP_SLOP }}>
              <ChipRow options={groups} active={active} onToggle={setGroup} onClear={() => setGroup(null)} label="Muscle group" inset={routinePage.side} />
            </View>
            <Text
              accessible
              accessibilityLabel={data.summary.replace(" · ", ", ")}
              tone="muted"
              style={{ marginTop: spacing.md - CHIP_SLOP, marginHorizontal: routinePage.side + 2, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
            >
              {`${data.recordCount} ${data.recordCount === 1 ? "record" : "records"}`}
              {data.newCount > 0 ? (
                <>
                  {" · "}
                  <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>{`${data.newCount} new`}</Text>
                </>
              ) : null}
            </Text>
            {shown.map((exercise) => (
              <ExerciseCard key={exercise.exerciseId} exercise={exercise} />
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
function ExerciseCard({ exercise }: { exercise: AllRecordsExercise }) {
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
        {exercise.rows.map((row, i) => (
          <RecordListRow key={row.name} row={row} first={i === 0} />
        ))}
      </View>
    </View>
  );
}
