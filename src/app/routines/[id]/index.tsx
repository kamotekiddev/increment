import { Redirect, router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";

import { Text } from "@/components";
import { splitTarget } from "@/today/nextPreview";
import { previewRowLabel } from "@/today/todayText";
import { useNextPreview } from "@/today/todayQueries";
import { useLockedRoutineIds } from "@/routines/lockedRoutines";
import { Card, PageTitle, PinnedAction, SectionHeader, TopBar, TopIcon, TopText } from "@/routines/RoutineChrome";
import { RoutineExerciseCard } from "@/routines/RoutineExerciseCard";
import { routineTileDays, routineTileExercises } from "@/routines/routineListText";
import { loadRoutine, useRoutineExercises, useRoutines } from "@/routines/routineQueries";
import { fontFamily, fontSize, lineHeight, routinePage, spacing, useColors } from "@/theme";
import { useStartWorkout } from "@/workout/useStartWorkout";

type Loaded = Awaited<ReturnType<typeof loadRoutine>>;

/** A routine, read-only: its days, its exercises with what each will ask for next time, and Start workout. Edit opens the editor. */
export default function RoutineViewScreen() {
  const colors = useColors();
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Number(idParam);
  const [routine, setRoutine] = useState<Loaded | undefined>(undefined);
  const rows = useRoutineExercises(id);
  const preview = useNextPreview(rows === undefined ? undefined : id);
  const lockedIds = useLockedRoutineIds(useRoutines());
  const { start, sheet } = useStartWorkout();

  // Reloaded on every focus, so a name or days saved in Edit show on return.
  useFocusEffect(
    useCallback(() => {
      loadRoutine(id).then(setRoutine);
    }, [id]),
  );

  // A Locked routine has no view: its tile and any link open the locked Edit screen.
  if (lockedIds?.has(id)) return <Redirect href={{ pathname: "/routines/[id]/edit", params: { id: String(id) } }} />;

  const count = rows?.length ?? 0;
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <TopBar
          left={<TopIcon icon="chevron-back" label="Back" onPress={() => router.back()} />}
          right={routine ? <TopText label="Edit" onPress={() => router.push({ pathname: "/routines/[id]/edit", params: { id: String(id) } })} /> : undefined}
        />
        {routine ? (
          <ScrollView contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: routinePage.pinnedClearance }}>
            <View style={{ marginHorizontal: -routinePage.side }}>
              <PageTitle>{routine.name}</PageTitle>
            </View>
            <Text
              tone="accent"
              style={{ marginTop: spacing.xs, paddingHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.label, lineHeight: lineHeight.label }}
            >
              {`${routineTileDays(routine.days)} · ${routineTileExercises(count)}`}
            </Text>
            <SectionHeader
              title="Exercises"
              right={
                count > 0 ? (
                  <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small }}>
                    Next time
                  </Text>
                ) : undefined
              }
            />
            {rows && rows.length > 0 ? (
              <RoutineExerciseCard
                rows={rows.map((r) => ({ ...r, key: String(r.id) }))}
                trailing={(row, i) => {
                  // The preview and the rows reload separately: show a target only when both name the same exercise.
                  const match = preview?.rows[i]?.name === row.name ? preview.rows[i] : undefined;
                  const target = splitTarget(match?.targetText ?? "");
                  return (
                    <Text
                      accessibilityLabel={previewRowLabel(row.name, match?.targetText ?? "")}
                      style={{ fontFamily: fontFamily.bold, fontSize: fontSize.body, letterSpacing: -0.3 }}
                    >
                      {target.value}
                      <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption, letterSpacing: 0 }}>
                        {target.unit}
                      </Text>
                    </Text>
                  );
                }}
              />
            ) : rows ? (
              <Card style={{ minHeight: routinePage.rowMin, justifyContent: "center" }}>
                <Text tone="muted">No exercises yet. Tap Edit to add some.</Text>
              </Card>
            ) : null}
          </ScrollView>
        ) : routine === null ? (
          <View style={{ flex: 1, padding: spacing.xl }}>
            <Text tone="muted">Routine not found.</Text>
          </View>
        ) : null}
        {routine && lockedIds ? <PinnedAction icon="play" label="Start workout" disabled={count === 0} onPress={() => void start(id, routine.name)} /> : null}
      </View>
      {sheet}
    </>
  );
}
