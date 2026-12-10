import { router, Stack, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import { Pill, Text } from "@/components";
import { routineCountLabel } from "@/library/browseState";
import { ExerciseHero } from "@/library/ExerciseHero";
import { routineIdsWith, useExercise, useRoutineCounts } from "@/library/exerciseQueries";
import { capitalise } from "@/library/muscleGroups";
import { chooserRows, type ChooserRow } from "@/library/routineChooser";
import { RoutineChooserSheet } from "@/library/RoutineChooserSheet";
import { StatsRow } from "@/library/StatsRow";
import { useDetailStats } from "@/library/useDetailStats";
import { Card, CardRow, PinnedAction, SectionHeader, TopBar, TopIcon, TopText } from "@/routines/RoutineChrome";
import { loadLockedRoutineIds } from "@/routines/lockedRoutines";
import { loadRoutines } from "@/routines/routineQueries";
import { fontFamily, fontSize, libraryPage, lineHeight, radius, routinePage, spacing, useColors } from "@/theme";
import { findInProgressWorkout } from "@/workout/inProgressQueries";

export default function ExerciseDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = Number(id);
  const exercise = useExercise(exerciseId);
  const routineCounts = useRoutineCounts();
  const stats = useDetailStats(exerciseId);
  const [chooser, setChooser] = useState<{ rows: ChooserRow[] | undefined } | null>(null);

  // Which opening is current: a dismissed sheet (or an older tap) must not be reopened by a late result.
  const opening = useRef(0);

  async function openChooser() {
    if (chooser) return;
    const mine = ++opening.current;
    setChooser({ rows: undefined });
    try {
      const routines = await loadRoutines();
      const lockedIds = await loadLockedRoutineIds();
      if (mine !== opening.current) return;
      setChooser({
        rows: chooserRows(routines, { lockedIds, containing: routineIdsWith(exerciseId), workoutRoutineId: findInProgressWorkout()?.routineId ?? null }),
      });
    } catch {
      // The routines could not be read: close the sheet rather than show it empty.
      if (mine === opening.current) setChooser(null);
    }
  }

  const routines = routineCounts.get(exerciseId) ?? 0;
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <TopBar
          left={<TopIcon icon="chevron-back" label="Back to library" onPress={() => router.back()} />}
          right={
            exercise?.isCustom ? (
              <TopText label="Edit" onPress={() => router.push(`/exercise/${exercise.id}/edit`)} />
            ) : routines > 0 ? (
              <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                {`In ${routineCountLabel(routines)}`}
              </Text>
            ) : undefined
          }
        />
        <ScrollView contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: routinePage.pinnedClearance, gap: spacing.lg }}>
          {exercise ? (
            <>
              <ExerciseHero equipment={exercise.equipment} slug={exercise.slug} />
              <View style={{ gap: spacing.sm }}>
                <Text accessibilityRole="header" style={{ paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: libraryPage.titleSize, lineHeight: libraryPage.titleLine, letterSpacing: -0.9 }}>
                  {exercise.name}
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                  {exercise.muscles.map((muscle, index) => (
                    <Pill key={muscle} label={capitalise(muscle)} tone={index === 0 ? "progress" : "plain"} />
                  ))}
                  <Pill label={capitalise(exercise.equipment)} tone="plain" />
                </View>
              </View>
              {stats.length > 0 ? <StatsRow stats={stats} /> : null}
              {exercise.instructions.length > 0 ? (
                <View>
                  <SectionHeader title="How to" top={2} />
                  <Card style={{ borderRadius: radius.panel }}>
                    {exercise.instructions.map((step, index) => (
                      <CardRow key={index} first={index === 0} style={{ flexDirection: "row", gap: spacing.md, paddingVertical: 10 }}>
                        <Text tone="accent" style={{ width: 18, fontFamily: fontFamily.bold, fontSize: fontSize.label, lineHeight: 20 }}>
                          {index + 1}
                        </Text>
                        <Text style={{ flex: 1, fontSize: fontSize.label, lineHeight: 20 }}>{step}</Text>
                      </CardRow>
                    ))}
                  </Card>
                </View>
              ) : null}
            </>
          ) : exercise === null ? (
            <Text tone="muted">Exercise not found.</Text>
          ) : null}
        </ScrollView>
        {exercise ? <PinnedAction label="Add to routine" onPress={() => void openChooser()} /> : null}
      </View>
      {exercise ? (
        <RoutineChooserSheet
          visible={chooser !== null}
          exerciseName={exercise.name}
          rows={chooser?.rows}
          onPick={(routineId) => {
            opening.current++;
            setChooser(null);
            router.push({ pathname: "/routines/[id]/edit", params: { id: String(routineId), add: String(exercise.id) } });
          }}
          onDismiss={() => {
            opening.current++;
            setChooser(null);
          }}
        />
      ) : null}
    </>
  );
}
