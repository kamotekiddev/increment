import Ionicons from "@expo/vector-icons/Ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import { BottomBar, Button, DiscardChangesSheet, isDirty, SubScreenHeader, Text, useDiscardGuard } from "@/components";
import { db } from "@/db/client";
import { exerciseMeta } from "@/library/exerciseMeta";
import { PAYWALL_PATH } from "@/pro/proRoutes";
import { checkDraftSave } from "@/routines/draftSaveCheck";
import { DeleteRoutineSheet } from "@/routines/DeleteRoutineSheet";
import { EmptyExercises } from "@/routines/EmptyExercises";
import { ExerciseSetupSheet } from "@/routines/ExerciseSetupSheet";
import { LOCKED_ROUTINE_NOTE, WORKOUT_NOTE } from "@/routines/lockedRoutineText";
import { isProNow, useLockedRoutineIds } from "@/routines/lockedRoutines";
import { RemoveExerciseSheet } from "@/routines/RemoveExerciseSheet";
import { SectionHeader, TextLink, TopIcon } from "@/routines/RoutineChrome";
import { addToDraft, draftFromSaved, type RoutineDraft, hasExercise, removeFromDraft, renameDraft, toggleDraftDay, updateInDraft, type DraftExercise } from "@/routines/routineDraft";
import { useRoutineDraft } from "@/routines/routineDraftStore";
import { RoutineExerciseCard } from "@/routines/RoutineExerciseCard";
import { RoutineFormCard } from "@/routines/RoutineFormCard";
import { routineNameMessage } from "@/routines/routineNameMessage";
import {
  countRoutineWorkouts,
  deleteRoutine,
  loadRoutine,
  loadRoutineExercises,
  loadRoutines,
  saveRoutineDraft,
  useRoutines,
} from "@/routines/routineQueries";
import { newExerciseSetup, type ExerciseSetup } from "@/routines/routineSetup";
import { defaultRule } from "@/engine";
import { loadPicked } from "@/library/exerciseQueries";
import { useDefaultRest } from "@/settings";
import { fontSize, lineHeight, routinePage, spacing, useColors } from "@/theme";
import type { OverloadRule } from "@/engine";
import type { Jumps } from "@/units";
import { findInProgressWorkout, useInProgressOnFocus } from "@/workout/inProgressQueries";
import { isBlockedByWorkout } from "@/workout/routineLock";
import { openWorkout } from "@/workout/useStartWorkout";
import { pastExercises } from "@/workout/workoutQueries";

/**
 * Edit routine. The changes are held in the routine draft and written together by Save; Cancel (the X, Android back,
 * the swipe) drops them. While the routine's workout is in progress, or it is Locked, the screen is read-only.
 */
export default function EditRoutineScreen() {
  const colors = useColors();
  const { id: idParam, add } = useLocalSearchParams<{ id: string; add?: string }>();
  const id = Number(idParam);

  const draft = useRoutineDraft((s) => s.draft);
  const change = useRoutineDraft((s) => s.change);
  const [missing, setMissing] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [workoutCount, setWorkoutCount] = useState(0);
  const [savedName, setSavedName] = useState("");
  // The draft as it was loaded from what is saved: close and Android back ask "Discard changes?" only when it differs.
  const [start, setStart] = useState<RoutineDraft | null>(null);
  // The exercise "Add to routine" put in the draft: closing its setup sheet without saving takes it out again.
  const seededKey = useRef<string | null>(null);
  const { defaultRestS } = useDefaultRest();

  const inProgress = useInProgressOnFocus();
  const blockedByWorkout = isBlockedByWorkout(inProgress, id);
  const lockedIds = useLockedRoutineIds(useRoutines());
  const pending = lockedIds === undefined;
  const locked = !!lockedIds && lockedIds.has(id);
  const readOnly = blockedByWorkout || locked || pending;

  // Open: seed the draft from what is saved. Leave: drop it, whether by Save, Cancel, back or swipe.
  useEffect(() => {
    let live = true;
    Promise.all([loadRoutine(id), loadRoutineExercises(id)]).then(([routine, rows]) => {
      if (!live) return;
      if (!routine) return setMissing(true);
      setSavedName(routine.name);
      let seeded = draftFromSaved(routine, rows);
      setStart(seeded);
      // Opened by "Add to routine" on Exercise detail: the exercise joins the draft with the default setup, and its setup sheet opens.
      const picked = add ? loadPicked(Number(add)) : null;
      if (picked && !hasExercise(seeded, picked.exerciseId)) {
        seeded = addToDraft(seeded, picked, newExerciseSetup(defaultRestS), {}, defaultRule(picked.loadType));
        seededKey.current = seeded.exercises[seeded.exercises.length - 1].key;
        setEditingKey(seededKey.current);
      }
      useRoutineDraft.getState().begin(seeded);
    });
    return () => {
      live = false;
      useRoutineDraft.getState().clear();
    };
    // Read once when the screen opens: the draft is seeded from what is saved (and the picked exercise), not re-seeded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Read-only (locked, or its workout started since Add to routine opened this) never opens the setup sheet.
  // Opened by "Add to routine", but the routine turned out Locked or in a workout: the seeded exercise goes out again.
  useEffect(() => {
    if (draft && seededKey.current && (blockedByWorkout || locked)) {
      const key = seededKey.current;
      seededKey.current = null;
      useRoutineDraft.getState().change((d) => removeFromDraft(d, key));
    }
  }, [draft, blockedByWorkout, locked]);

  const dirty = !readOnly && !!draft && !!start && isDirty(draft, start);

  const editing = readOnly ? null : (draft?.exercises.find((e) => e.key === editingKey) ?? null);
  const editingPast = useMemo(() => (editing ? pastExercises(db, id, editing.exerciseId) : []), [editing, id]);

  function dismissEditing() {
    if (editing && seededKey.current === editing.key) {
      change((d) => removeFromDraft(d, editing.key));
      seededKey.current = null;
    }
    setEditingKey(null);
  }

  // Back dismisses the topmost sheet (Remove, Delete, then the setup sheet) before it asks to discard.
  const guard = useDiscardGuard(dirty, {
    blocked: editing !== null || deleting,
    onBlockedBack: () => {
      if (confirmingRemove) setConfirmingRemove(false);
      else if (deleting) setDeleting(false);
      else dismissEditing();
    },
  });

  async function save() {
    if (!draft || saving) return;
    setSaving(true);
    try {
      // Read fresh: a refund or a started workout can land while the screen is open.
      const check = checkDraftSave(draft, await loadRoutines(), isProNow(), findInProgressWorkout());
      if (!check.ok) {
        if (check.reason === "name") setNameError(routineNameMessage(check.name));
        else setNameError("This routine can't be edited right now. Nothing was saved."); // Locked, or its workout started, since the screen opened.
        return;
      }
      saveRoutineDraft({ ...draft, name: check.name });
      router.back();
    } finally {
      setSaving(false);
    }
  }

  function saveExercise(setup: ExerciseSetup, jumps: Partial<Jumps>, rule?: OverloadRule) {
    if (!editing) return;
    change((d) => updateInDraft(d, editing.key, setup, jumps, rule));
    if (seededKey.current === editing.key) seededKey.current = null;
    setEditingKey(null);
  }

  function confirmRemove() {
    if (!editing) return;
    change((d) => removeFromDraft(d, editing.key));
    setConfirmingRemove(false);
    setEditingKey(null);
  }

  async function openDelete() {
    setWorkoutCount(await countRoutineWorkouts(id));
    setDeleting(true);
  }

  function confirmDelete() {
    deleteRoutine(id);
    setDeleting(false);
    router.dismissTo("/(tabs)/routines");
  }

  function addExercises() {
    router.push({ pathname: "/routines/add-exercises", params: { routineId: String(id) } });
  }

  const rows: DraftExercise[] = draft?.exercises ?? [];
  const note = blockedByWorkout ? WORKOUT_NOTE : locked ? LOCKED_ROUTINE_NOTE : null;

  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: guard.gestureEnabled }} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <SubScreenHeader
          title="Edit routine"
          variant={readOnly ? "back" : "close"}
          onBack={readOnly ? () => router.back() : guard.close}
          right={!readOnly && draft ? <TopIcon icon="ellipsis-horizontal" label="Delete routine" onPress={() => void openDelete()} /> : undefined}
        />
        {draft ? (
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: spacing.lg }}
            keyboardShouldPersistTaps="handled"
          >
            {note ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: 14, marginHorizontal: 2 }}>
                {blockedByWorkout ? (
                  <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />
                ) : (
                  <Ionicons name="lock-closed-outline" size={16} color={colors.inkMuted} />
                )}
                <Text tone="soft" style={{ flex: 1, fontSize: fontSize.small, lineHeight: lineHeight.small }}>
                  {note}
                </Text>
              </View>
            ) : null}
            <View style={{ marginTop: note ? spacing.lg : 20 }}>
              <RoutineFormCard
                name={draft.name}
                onChangeName={(text) => {
                  change((d) => renameDraft(d, text));
                  setNameError(null);
                }}
                days={draft.days}
                onToggleDay={(i) => change((d) => toggleDraftDay(d, i))}
                placeholder="e.g. Push day"
                error={nameError}
                disabled={readOnly}
              />
            </View>
            {rows.length > 0 ? (
              <>
                <SectionHeader
                  title="Exercises"
                  top={22}
                  right={!readOnly && rows.length > 1 ? <ReorderLink /> : undefined}
                />
                <RoutineExerciseCard
                  rows={rows}
                  dim={readOnly}
                  onPress={readOnly ? undefined : (row) => setEditingKey(row.key)}
                  addRow={readOnly ? undefined : { label: "Add exercise", onPress: addExercises }}
                />
              </>
            ) : readOnly ? (
              <SectionHeader title="Exercises" top={22} />
            ) : (
              <EmptyExercises onAdd={addExercises} />
            )}
          </ScrollView>
        ) : missing ? (
          <View style={{ flex: 1, padding: spacing.xl }}>
            <Text tone="muted">Routine not found.</Text>
          </View>
        ) : null}
        {draft && !pending ? (
          blockedByWorkout && inProgress ? (
            <BottomBar>
              <Button label="Resume workout" icon="play" stretch onPress={() => openWorkout(inProgress.id)} />
            </BottomBar>
          ) : locked ? (
            <BottomBar>
              <Button label="Unlock Pro" stretch onPress={() => router.push(PAYWALL_PATH)} />
            </BottomBar>
          ) : (
            <BottomBar>
              <Button label="Save" stretch disabled={saving} onPress={() => void save()} />
            </BottomBar>
          )
        ) : null}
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
            onDismiss={dismissEditing}
            onRemove={() => setConfirmingRemove(true)}
          />
          <RemoveExerciseSheet
            visible={confirmingRemove}
            exerciseName={editing.name}
            routineName={savedName}
            onConfirm={confirmRemove}
            onDismiss={() => setConfirmingRemove(false)}
          />
        </>
      ) : null}
      <DiscardChangesSheet {...guard.sheetProps} />
      <DeleteRoutineSheet
        visible={deleting}
        routineName={savedName}
        workoutCount={workoutCount}
        onConfirm={confirmDelete}
        onDismiss={() => setDeleting(false)}
      />
    </>
  );
}

function ReorderLink() {
  return <TextLink label="Reorder" onPress={() => router.push("/routines/reorder")} />;
}
