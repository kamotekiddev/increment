import { router, Stack } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";

import { BottomBar, Button, DiscardChangesSheet, isDirty, SubScreenHeader, useDiscardGuard } from "@/components";
import { exerciseMeta } from "@/library/exerciseMeta";
import { db } from "@/db/client";
import { checkDraftSave } from "@/routines/draftSaveCheck";
import { isProNow } from "@/routines/lockedRoutines";
import { EmptyExercises } from "@/routines/EmptyExercises";
import { ExerciseSetupSheet } from "@/routines/ExerciseSetupSheet";
import { LimitSheet } from "@/routines/LimitSheet";
import { SectionHeader, TextLink } from "@/routines/RoutineChrome";
import { emptyDraft, type RoutineDraft, removeFromDraft, renameDraft, toggleDraftDay, updateInDraft } from "@/routines/routineDraft";
import { useRoutineDraft } from "@/routines/routineDraftStore";
import { RoutineExerciseCard } from "@/routines/RoutineExerciseCard";
import { RoutineFormCard } from "@/routines/RoutineFormCard";
import { routineNameMessage } from "@/routines/routineNameMessage";
import { loadRoutines, saveRoutineDraft } from "@/routines/routineQueries";
import { RemoveExerciseSheet } from "@/routines/RemoveExerciseSheet";
import type { ExerciseSetup } from "@/routines/routineSetup";
import { routinePage, spacing, useColors } from "@/theme";
import type { OverloadRule } from "@/engine";
import type { Jumps } from "@/units";
import { findInProgressWorkout } from "@/workout/inProgressQueries";
import { pastExercises } from "@/workout/workoutQueries";

/** New routine. Nothing is saved until Create routine; the picker and the setup sheet work on the routine draft. */
export default function NewRoutineScreen() {
  const colors = useColors();
  const draft = useRoutineDraft((s) => s.draft);
  const change = useRoutineDraft((s) => s.change);
  const [nameError, setNameError] = useState<string | null>(null);
  const [limitOpen, setLimitOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const [start] = useState<RoutineDraft>(emptyDraft);

  useEffect(() => {
    useRoutineDraft.getState().begin(emptyDraft());
    return () => useRoutineDraft.getState().clear();
  }, []);

  const editing = draft?.exercises.find((e) => e.key === editingKey) ?? null;
  const editingPast = useMemo(() => (editing ? pastExercises(db, 0, editing.exerciseId) : []), [editing]);

  // Back dismisses the topmost sheet (Remove, Limit, then the setup sheet) before it asks to discard.
  const guard = useDiscardGuard(!!draft && isDirty(draft, start), {
    blocked: editing !== null || limitOpen,
    onBlockedBack: () => {
      if (confirmingRemove) setConfirmingRemove(false);
      else if (limitOpen) setLimitOpen(false);
      else setEditingKey(null);
    },
  });

  async function create() {
    if (!draft || saving) return;
    setSaving(true);
    try {
      // Read fresh, so the limit and the duplicate check use what is saved now.
      const check = checkDraftSave(draft, await loadRoutines(), isProNow(), findInProgressWorkout());
      if (!check.ok) {
        if (check.reason === "limit") setLimitOpen(true);
        else if (check.reason === "name") setNameError(routineNameMessage(check.name));
        return;
      }
      const id = saveRoutineDraft({ ...draft, name: check.name });
      router.replace({ pathname: "/routines/[id]", params: { id: String(id) } });
    } finally {
      setSaving(false);
    }
  }

  function saveExercise(setup: ExerciseSetup, jumps: Partial<Jumps>, rule?: OverloadRule) {
    if (!editing) return;
    change((d) => updateInDraft(d, editing.key, setup, jumps, rule));
    setEditingKey(null);
  }

  function addExercises() {
    router.push({ pathname: "/routines/add-exercises", params: { routineId: "0" } });
  }

  const rows = draft?.exercises ?? [];
  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: guard.gestureEnabled }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <SubScreenHeader title="New routine" variant="close" onBack={guard.close} />
        {draft ? (
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: spacing.lg, flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={{ marginTop: spacing.lg }}>
              <RoutineFormCard
                name={draft.name}
                onChangeName={(text) => {
                  change((d) => renameDraft(d, text));
                  setNameError(null);
                }}
                days={draft.days}
                onToggleDay={(i) => change((d) => toggleDraftDay(d, i))}
                placeholder="e.g. Upper body"
                error={nameError}
                autoFocus
              />
            </View>
            {rows.length > 0 ? (
              <>
                <SectionHeader
                  title="Exercises"
                  top={22}
                  right={rows.length > 1 ? <TextLink label="Reorder" onPress={() => router.push("/routines/reorder")} /> : undefined}
                />
                <RoutineExerciseCard rows={rows} onPress={(row) => setEditingKey(row.key)} addRow={{ label: "Add exercise", onPress: addExercises }} />
              </>
            ) : (
              <View style={{ flex: 1, justifyContent: "center" }}>
                <EmptyExercises onAdd={addExercises} />
              </View>
            )}
          </ScrollView>
        ) : null}
        <BottomBar>
          <Button label="Create routine" stretch disabled={saving || !draft || draft.name.trim() === "" || rows.length === 0} onPress={() => void create()} />
        </BottomBar>
      </View>
      {editing ? (
        <>
          <ExerciseSetupSheet
            visible={!confirmingRemove}
            exerciseName={editing.name}
            subtitle={exerciseMeta(editing)}
            initial={editing}
            rule={editing.rule}
            loadType={editing.loadType}
            jumps={editing}
            past={editingPast}
            primaryLabel="Save"
            onSubmit={saveExercise}
            onDismiss={() => setEditingKey(null)}
            onRemove={() => setConfirmingRemove(true)}
          />
          <RemoveExerciseSheet
            visible={confirmingRemove}
            exerciseName={editing.name}
            routineName={draft?.name.trim() || "this routine"}
            onConfirm={() => {
              change((d) => removeFromDraft(d, editing.key));
              setConfirmingRemove(false);
              setEditingKey(null);
            }}
            onDismiss={() => setConfirmingRemove(false)}
          />
        </>
      ) : null}
      <DiscardChangesSheet {...guard.sheetProps} />
      <LimitSheet visible={limitOpen} onDismiss={() => setLimitOpen(false)} backTo="/(tabs)/routines" />
    </>
  );
}
