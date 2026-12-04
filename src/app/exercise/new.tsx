import { router, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";

import { db } from "@/db/client";
import { afterSaveTarget } from "@/library/createFlow";
import { canSubmit, newExerciseRow, type ExerciseDraft } from "@/library/customExerciseDraft";
import { exerciseNameMessage, validateExerciseName } from "@/library/customExerciseName";
import { exerciseNameRefs, insertCustomExercise } from "@/library/customExerciseQueries";
import { ExerciseFormCard, FormTitle } from "@/library/ExerciseFormCard";
import { StepsField } from "@/library/StepsField";
import { useSaveButtonKind } from "@/library/useSaveButtonKind";
import { PAYWALL_PATH } from "@/pro/proRoutes";
import { PinnedAction, TopBar, TopIcon } from "@/routines/RoutineChrome";
import { routinePage, useColors } from "@/theme";

/**
 * New exercise. Opens for everyone; for a free lifter the bottom button is Unlock Pro and opens the Paywall,
 * saving nothing, with everything typed kept in place. `name` pre-fills the Name field.
 */
export default function NewExerciseScreen() {
  const colors = useColors();
  const { name: initialName, routineId } = useLocalSearchParams<{ name?: string; routineId?: string }>();
  const button = useSaveButtonKind();
  const [draft, setDraft] = useState<ExerciseDraft>({
    name: initialName ?? "",
    group: null,
    equipment: null,
    steps: [],
  });
  const [saving, setSaving] = useState(false);

  // Every library and custom name, read when the screen opens (it is a fresh screen on each visit).
  const existing = useMemo(() => exerciseNameRefs(db), []);
  const nameResult = validateExerciseName(draft.name, existing);
  const nameError = exerciseNameMessage(nameResult, draft.name);
  const ready = canSubmit(draft, nameResult.ok);

  function save() {
    if (saving || !ready) return;
    setSaving(true);
    try {
      const target = afterSaveTarget(routineId, insertCustomExercise(db, newExerciseRow(draft)));
      if (target.kind === "picker") router.dismissTo({ pathname: "/routines/add-exercises", params: target.params });
      else router.back();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <TopBar left={<TopIcon icon="close" label="Cancel" onPress={() => router.back()} />} />
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: routinePage.pinnedClearance }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <FormTitle title="New exercise" tag="Pro" tone="progress" />
          <View style={{ marginTop: 18, gap: 18 }}>
            <ExerciseFormCard draft={draft} onChange={setDraft} nameError={nameError} autoFocus={!initialName} />
            <StepsField steps={draft.steps} onChange={(steps) => setDraft({ ...draft, steps })} />
          </View>
        </ScrollView>
        {button === "save" ? (
          <PinnedAction label="Save exercise" disabled={!ready || saving} onPress={save} />
        ) : (
          <PinnedAction label="Unlock Pro" icon="lock-closed" onPress={() => router.push(PAYWALL_PATH)} />
        )}
      </View>
    </>
  );
}
