import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

import { db } from "@/db/client";
import { defaultRule, type OverloadRule } from "@/engine";
import { createdPick, newExerciseParams } from "@/library/createFlow";
import { exerciseMeta } from "@/library/exerciseMeta";
import { useExercises, type LibraryExercise } from "@/library/exerciseQueries";
import { ExercisePicker } from "@/routines/ExercisePicker";
import { ExerciseSetupSheet } from "@/routines/ExerciseSetupSheet";
import { PageTitle, PinnedAction, TopBar, TopIcon } from "@/routines/RoutineChrome";
import { addToDraft, removeExerciseFromDraft } from "@/routines/routineDraft";
import { useRoutineDraft } from "@/routines/routineDraftStore";
import { newExerciseSetup, type ExerciseSetup } from "@/routines/routineSetup";
import { useDefaultRest } from "@/settings";
import { routinePage, useColors } from "@/theme";
import type { Jumps } from "@/units";
import { pastExercises } from "@/workout/workoutQueries";

/** Add exercises: every pick or removal goes to the routine draft, which Save (or Create routine) writes. `routineId` is 0 for a routine not created yet. */
export default function AddExercisesScreen() {
  const colors = useColors();
  const { routineId: param, created } = useLocalSearchParams<{ routineId: string; created?: string }>();
  const routineId = Number(param);
  const exercises = useExercises();
  const { defaultRestS } = useDefaultRest();
  const draft = useRoutineDraft((s) => s.draft);
  const change = useRoutineDraft((s) => s.change);
  const [picked, setPicked] = useState<LibraryExercise | null>(null);
  const [open, setOpen] = useState(false);

  // No draft (the app was restored straight onto this screen): nothing to add to.
  useEffect(() => {
    if (!useRoutineDraft.getState().draft) router.back();
  }, []);

  const addedIds = useMemo(() => new Set(draft?.exercises.map((e) => e.exerciseId) ?? []), [draft]);

  // Back from New exercise with the saved exercise: pick it and open its setup, once its row has loaded.
  const createdExercise = useMemo(() => createdPick(exercises, created), [exercises, created]);
  const [handledCreated, setHandledCreated] = useState<string>();
  if (createdExercise && created !== handledCreated) {
    setHandledCreated(created);
    setPicked(createdExercise);
    setOpen(true);
  }
  useEffect(() => {
    if (created && created === handledCreated) router.setParams({ created: undefined });
  }, [created, handledCreated]);

  const rule = useMemo(() => defaultRule(picked?.loadType ?? "weighted"), [picked]);
  // Finished workouts of this exercise in this routine (one removed and added back), for the rule panel's preview.
  const past = useMemo(() => (picked && routineId > 0 ? pastExercises(db, routineId, picked.id) : []), [picked, routineId]);

  function onSubmit(setup: ExerciseSetup, jumps: Partial<Jumps>, saved?: OverloadRule) {
    if (!picked) return;
    const { id, name, muscles, equipment, loadType } = picked;
    change((d) => addToDraft(d, { exerciseId: id, name, muscles, equipment, loadType }, setup, jumps, saved ?? rule));
    setOpen(false);
  }

  const count = draft?.exercises.length ?? 0;
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <TopBar left={<TopIcon icon="chevron-back" label="Back" onPress={() => router.back()} />} />
        <View style={{ marginHorizontal: 0 }}>
          <PageTitle>Add exercises</PageTitle>
        </View>
        <View style={{ flex: 1 }}>
          <ExercisePicker
            exercises={exercises}
            addedIds={addedIds}
            onAdd={(exercise) => {
              setPicked(exercise);
              setOpen(true);
            }}
            onRemove={(exercise) => change((d) => removeExerciseFromDraft(d, exercise.id))}
            onCreate={(search) => router.push({ pathname: "/exercise/new", params: newExerciseParams(search, routineId) })}
            bottomInset={routinePage.pinnedClearance}
          />
        </View>
        <PinnedAction label={count > 0 ? `Done · ${count} added` : "Done"} onPress={() => router.back()} />
      </View>
      <ExerciseSetupSheet
        visible={open}
        exerciseName={picked?.name ?? ""}
        subtitle={picked ? exerciseMeta(picked) : ""}
        initial={newExerciseSetup(defaultRestS)}
        rule={rule}
        loadType={picked?.loadType ?? "weighted"}
        past={past}
        primaryLabel="Add to routine"
        onSubmit={onSubmit}
        onDismiss={() => setOpen(false)}
      />
    </>
  );
}
