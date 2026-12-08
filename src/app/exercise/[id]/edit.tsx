import { router, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import { BottomBar, Button, DiscardChangesSheet, isDirty, SubScreenHeader, Tag, Text, useDiscardGuard } from "@/components";
import { db } from "@/db/client";
import { canSubmit, draftFromExercise, newExerciseRow, type ExerciseDraft } from "@/library/customExerciseDraft";
import { BODYWEIGHT_LOCKED_NOTE, lockedEquipment } from "@/library/customExerciseEquipment";
import { exerciseNameMessage, validateExerciseName } from "@/library/customExerciseName";
import { exerciseNameRefs, isExerciseUsed, updateCustomExercise } from "@/library/customExerciseQueries";
import { DeleteExerciseSheet } from "@/library/DeleteExerciseSheet";
import { deleteCustomExercise, exerciseDeleteInfo, type ExerciseDeleteInfo } from "@/library/deleteCustomExercise";
import { useExercise, type Exercise } from "@/library/exerciseQueries";
import { StepsField } from "@/library/StepsField";
import { useSaveButtonKind } from "@/library/useSaveButtonKind";
import { ExerciseFormCard } from "@/library/ExerciseFormCard";
import { customExercisePaywallLine } from "@/library/customExerciseGate";
import { PAYWALL_PATH } from "@/pro/proRoutes";
import { TopIcon } from "@/routines/RoutineChrome";
import { routinePage, spacing, useColors } from "@/theme";

/** Edit exercise: a custom exercise's fields, filled in. Not found, or a library exercise, shows a plain message. */
export default function EditExerciseScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useExercise(Number(id));

  if (exercise && exercise.isCustom) return <EditExerciseForm exercise={exercise} />;
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SubScreenHeader title="Edit exercise" variant="close" onBack={() => router.back()} />
      {exercise === undefined ? null : (
        <Text tone="muted" style={{ padding: spacing.xl }}>
          {exercise === null ? "Exercise not found." : "Only exercises you made can be edited."}
        </Text>
      )}
    </View>
  );
}

/**
 * Opens for everyone; for a free lifter the bottom button is Unlock Pro and opens the Paywall, saving nothing,
 * with every change kept in place. Delete exercise stays for everyone.
 */
function EditExerciseForm({ exercise }: { exercise: Exercise }) {
  const colors = useColors();
  const button = useSaveButtonKind();
  const [start] = useState<ExerciseDraft>(() => draftFromExercise(exercise));
  const [draft, setDraft] = useState<ExerciseDraft>(start);
  // Read when the delete sheet opens, so the routines and the workout count are current.
  const [deleteInfo, setDeleteInfo] = useState<ExerciseDeleteInfo | null>(null);
  const guard = useDiscardGuard(isDirty(draft, start), { blocked: deleteInfo !== null, onBlockedBack: () => setDeleteInfo(null) });
  const [saving, setSaving] = useState(false);
  const deleting = useRef(false);

  // Read when the screen opens (it is a fresh screen on each visit).
  const existing = useMemo(() => exerciseNameRefs(db), []);
  const used = useMemo(() => isExerciseUsed(db, exercise.id), [exercise.id]);
  const locked = lockedEquipment(exercise.equipment, used);

  const nameResult = validateExerciseName(draft.name, existing, exercise.id);
  const nameError = exerciseNameMessage(nameResult, draft.name);
  const ready = canSubmit(draft, nameResult.ok);

  function save() {
    if (saving || !ready) return;
    setSaving(true);
    try {
      updateCustomExercise(db, exercise.id, newExerciseRow(draft));
      router.back();
    } finally {
      setSaving(false);
    }
  }

  function openDeleteSheet() {
    setDeleteInfo(exerciseDeleteInfo(db, exercise.id));
  }

  function confirmDelete() {
    if (deleting.current) return;
    deleting.current = true;
    let deleted = false;
    try {
      const result = deleteCustomExercise(db, exercise.id);
      if (result === "in-progress") {
        setDeleteInfo(exerciseDeleteInfo(db, exercise.id));
        return;
      }
      deleted = result === "deleted";
    } finally {
      // Stay locked only after a successful delete (the screen is leaving); any other path re-arms Delete.
      if (!deleted) deleting.current = false;
    }
    setDeleteInfo(null);
    // Leave Edit and the Exercise detail under it: the exercise is gone.
    if (router.canDismiss()) router.dismiss(2);
    else router.back();
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: guard.gestureEnabled }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <SubScreenHeader
          title="Edit exercise"
          variant="close"
          onBack={guard.close}
          right={
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Tag kind="info" label="Custom" />
              <TopIcon icon="ellipsis-horizontal" label="Delete exercise" onPress={openDeleteSheet} />
            </View>
          }
        />
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: spacing.lg }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={{ marginTop: spacing.lg, gap: 18 }}>
            <ExerciseFormCard
              draft={draft}
              onChange={setDraft}
              nameError={nameError}
              lockedEquipment={locked}
              equipmentNote={locked.length > 0 ? BODYWEIGHT_LOCKED_NOTE : undefined}
            />
            <StepsField steps={draft.steps} onChange={(steps) => setDraft({ ...draft, steps })} />
          </View>
        </ScrollView>
        <BottomBar>
          {button === "save" ? (
            <Button label="Save changes" stretch disabled={!ready || saving} onPress={save} />
          ) : (
            <>
              <Text tone="muted" style={{ textAlign: "center" }}>
                {customExercisePaywallLine(false)}
              </Text>
              <Button label="Unlock Pro" icon="lock-closed" stretch onPress={() => router.push(PAYWALL_PATH)} />
            </>
          )}
        </BottomBar>
      </View>
      <DiscardChangesSheet {...guard.sheetProps} />
      <DeleteExerciseSheet
        visible={deleteInfo !== null}
        name={exercise.name}
        info={deleteInfo}
        onConfirm={confirmDelete}
        onDismiss={() => setDeleteInfo(null)}
      />
    </>
  );
}
