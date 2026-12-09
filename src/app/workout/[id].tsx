import Ionicons from "@expo/vector-icons/Ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppState, Pressable, ScrollView, View } from "react-native";

import { haptic } from "@/haptics";
import { AddRow, BottomBar, HeaderPillButton, Input, Text } from "@/components";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fontFamily, fontSize, minTouch, opacity, radius, spacing, train, useColors } from "@/theme";
import { inCurrentUnit } from "@/engine";
import { useKeepScreenAwake, useShowPreviousSet, useUnit } from "@/settings";
import { jumpKgFor } from "@/units";
import { type SetEdit, followUnitRows, lastColumn, lastSetText, parseReps, parseWeight, weightFieldText, typeDraft, clearDraft, EMPTY_DRAFTS, type WeightDrafts } from "@/workout";
import { targetLine } from "@/workout/bannerText";
import { targetText } from "@/workout/cardLine";
import { lastTopKg } from "@/workout/lastColumn";
import { finishRoute, liveNav, type LiveNav } from "@/workout/liveNav";
import { toRestExercises } from "@/workout/restExercises";
import { RestPanel, RestScreenBody } from "@/workout/RestPanel";
import { useRestNow } from "@/workout/useRestNow";
import { scheduleRestNotification } from "@/workout/restNotification";
import { useRestStore } from "@/workout/restStore";
import { endedWhileAway, trackAway, type AwayTrace } from "@/workout/restAway";
import { nextUp, nextUpCard, onSetToggled, resolveExpiry, restRemaining, workoutComplete } from "@/workout/restTimer";
import { setCheckCue, setNumberCue } from "@/a11y/stateCues";
import { currentSetIndex } from "@/workout/currentSet";
import { FinishWorkoutSheet } from "@/workout/FinishWorkoutSheet";
import { allDonePrompt, type FinishPrompt } from "@/workout/workoutPromptText";
import { DiscardWorkoutSheet } from "@/workout/DiscardWorkoutSheet";
import { elapsedText } from "@/workout/elapsedText";
import { setFieldLabel, setRowLabel, workoutTimeLabel } from "@/workout/a11yLabels";
import { findInProgressWorkout, useNow } from "@/workout/inProgressQueries";
import { useWorkoutWakeLock } from "@/workout/useWorkoutWakeLock";
import { canMarkDone } from "@/workout/markDone";
import { firstOpenExercise } from "@/workout/resume";
import { loadOffers } from "@/workout/summaryQueries";
import {
  addSet,
  discardWorkout,
  editSet,
  finishWorkout,
  markSetDone,
  useLastExercises,
  useWorkout,
} from "@/workout/workoutQueries";

/** Column widths of the one-line set row (the Last column takes the rest). */
const col = { set: train.setCol, weight: train.weightCol, reps: train.repsCol } as const;

/** The bottom bar: a 60 × 60 Previous and a Next (or Finish workout) that is grey until the exercise is done, then accent. */
function LiveBottomBar({ nav, onPrevious, onNext }: { nav: LiveNav; onPrevious: () => void; onNext: () => void }) {
  const colors = useColors();
  const next = nav.next;
  const ready = next.ready;
  const ink = ready ? colors.onAccent : colors.ink;
  return (
    <BottomBar>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={nav.previousLabel}
          accessibilityState={{ disabled: nav.previousDisabled }}
          disabled={nav.previousDisabled}
          onPress={onPrevious}
          style={({ pressed }) => ({
            width: train.navButton,
            height: train.navButton,
            borderRadius: radius.button,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.sunk,
            opacity: nav.previousDisabled ? opacity.disabled : pressed ? opacity.pressed : 1,
          })}
        >
          <Ionicons name="chevron-back" size={24} color={colors.ink} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={next.label}
          onPress={onNext}
          style={({ pressed }) => ({
            flex: 1,
            minHeight: train.navButton,
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.md,
            paddingHorizontal: spacing.lg,
            borderRadius: radius.button,
            backgroundColor: ready ? colors.accent : colors.sunk,
            opacity: pressed ? opacity.pressed : 1,
          })}
        >
          {next.kind === "finish" ? <Ionicons name="checkmark" size={24} color={ink} /> : null}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numeric style={{ color: ink, opacity: ready ? 0.85 : 1, fontFamily: fontFamily.medium, fontSize: fontSize.caption }}>
              {next.kind === "finish" ? next.detail : next.kicker}
            </Text>
            <Text numberOfLines={1} style={{ color: ink, fontFamily: fontFamily.semibold, fontSize: fontSize.lead }}>
              {next.kind === "finish" ? next.title : next.name}
            </Text>
          </View>
          {next.kind === "next" ? (
            <>
              {next.detail ? (
                <Text numeric numberOfLines={1} style={{ color: ink, fontFamily: fontFamily.bold, fontSize: fontSize.small }}>
                  {next.detail}
                </Text>
              ) : null}
              <Ionicons name="chevron-forward" size={20} color={ink} />
            </>
          ) : null}
        </Pressable>
      </View>
    </BottomBar>
  );
}

/** A header action with no circle: an icon button of 44 pt, or a text link. */
function HeaderIcon({ icon, label, onPress }: { icon: "chevron-down" | "ellipsis-horizontal"; label: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({ width: minTouch, height: minTouch, alignItems: "center", justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
    >
      <Ionicons name={icon} size={icon === "chevron-down" ? 24 : 20} color={colors.ink} />
    </Pressable>
  );
}

/** A number field that saves as the lifter types. Shows the saved value again whenever it changes elsewhere. */
function NumberField({
  value,
  label,
  keyboardType,
  parse,
  onText,
  flat,
}: {
  value: string;
  label: string;
  keyboardType: "decimal-pad" | "number-pad";
  parse: (text: string) => number | null | undefined;
  onText: (text: string) => void;
  /** A set that is done shows its numbers flat; an open one shows them in a tile. */
  flat: boolean;
}) {
  const colors = useColors();
  // The draft is what is being typed ("62." stays "62."). It is dropped once the saved value no longer matches it.
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft !== null && parse(draft) === parse(value) ? draft : value;
  return (
    <Input
      accessibilityLabel={label}
      value={text}
      keyboardType={keyboardType}
      selectTextOnFocus
      onChangeText={(t) => {
        setDraft(t);
        onText(t);
      }}
      onBlur={() => setDraft(null)}
      style={{
        flex: 1,
        textAlign: "center",
        fontFamily: fontFamily.bold,
        fontVariant: ["tabular-nums"],
        fontSize: train.setNumber,
        letterSpacing: -0.4,
        minHeight: train.setTile,
        borderRadius: train.tileCorner,
        paddingHorizontal: spacing.xs,
        backgroundColor: flat ? "transparent" : colors.bg,
      }}
    />
  );
}

export default function LiveWorkoutScreen() {
  const { unit } = useUnit();
  const { showPreviousSet } = useShowPreviousSet();
  useWorkoutWakeLock(useKeepScreenAwake().keepScreenAwake);
  // Weight text typed after an edit, per set; dropped on a unit switch, a check, or leaving the screen.
  const [drafts, setDrafts] = useState<WeightDrafts>(EMPTY_DRAFTS);
  const colors = useColors();
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const [workout, setWorkout] = useWorkout(Number(idParam));
  const lastExercises = useLastExercises(Number(idParam));
  const [current, setCurrent] = useState(0);
  const [startedAt] = useState(() => findInProgressWorkout()?.startedAt ?? Date.now());
  const now = useNow(true);
  const [discarding, setDiscarding] = useState(false);
  // True while the rest shows full screen. A rest started or replaced on this screen opens it; "Show sets" folds it into the small panel, and reopening the workout mid-rest starts folded.
  const [restFull, setRestFull] = useState(false);
  const insets = useSafeAreaInsets();
  const [routineName, setRoutineName] = useState<string | null>(null);
  const timer = useRestStore((s) => s.timer);
  const restClock = useRestNow(timer?.endsAt ?? null);
  // The clock is idle between rests, so on the first frame of a new rest it is stale. Never read it before the rest began.
  const restNow = timer ? Math.max(restClock, timer.endsAt - timer.totalMs) : restClock;
  const restStore = useRestStore;
  // False until this screen has seen the rest running: a rest already over on return ended while away.
  const sawRunning = useRef(false);
  // When the app last left the foreground, so a rest that ended while it was away gets no buzz.
  // Starts from the state at mount, so a screen opened while the app is in the background begins away.
  const away = useRef<AwayTrace | null>(trackAway(null, AppState.currentState ?? "active", Date.now()));
  const restExercises = useMemo(() => (workout ? toRestExercises(workout.exercises, unit) : []), [workout, unit]);
  // The latest exercises and viewed index, so a rest ending reads them at call time, not from a stale render.
  // The newest workout, updated at once by Add set so rapid taps build on each other instead of on one render.
  const newest = useRef(workout);
  useEffect(() => {
    newest.current = workout;
  }, [workout]);
  const latest = useRef({ restExercises, current, unit });
  useEffect(() => {
    latest.current = { restExercises, current, unit };
  });

  // The workout opens on the first exercise that still has an open set, once it has loaded.
  const placed = useRef(false);
  useEffect(() => {
    if (!workout || placed.current) return;
    placed.current = true;
    const start = firstOpenExercise(workout.exercises);
    // The rest-expiry effect below runs in this same commit and must see the exercise being shown.
    latest.current.current = start;
    setCurrent(start);
  }, [workout]);

  // A timer left over from another workout is dropped.
  useEffect(() => {
    const { workoutId, clear } = restStore.getState();
    if (workoutId !== null && workoutId !== Number(idParam)) clear();
  }, [idParam, restStore]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      away.current = trackAway(away.current, state, Date.now());
    });
    return () => sub.remove();
  }, []);

  /**
   * A rest reached zero (countdown, -15s to zero, or found over on return): clears the timer, buzzes
   * unless it ended while the app was away (Skip passes true: the lifter's own tap needs no buzz), and moves to the next exercise when the rules say so.
   */
  function endRest(unseen: boolean) {
    const running = restStore.getState().timer;
    if (!running) return;
    const expiry = resolveExpiry({
      exercises: latest.current.restExercises,
      timer: running,
      viewingIndex: latest.current.current,
      endedWhileAway: unseen || endedWhileAway(running.endsAt, away.current),
    });
    restStore.getState().clear();
    if (expiry.buzz) haptic("restEnded");
    if (expiry.advanceTo !== null) setCurrent(expiry.advanceTo);
  }

  useEffect(() => {
    if (!timer || !workout) return;
    if (restRemaining(timer, restNow).ended) endRest(!sawRunning.current);
    else sawRunning.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restNow, timer, workout]);

  // Schedules or reschedules the rest-over notification when a rest starts, is replaced or is adjusted.
  // Cancelling is done by the store subscriber in restNotification.ts.
  // The unit is read from `latest` and is not a dependency: a notification keeps the unit it was
  // scheduled in, so switching unit never reschedules it. The next rest uses the current unit.
  const endsAt = timer?.endsAt;
  // Waits for the workout to load: before that the Next up line cannot be built.
  const loaded = !!workout;
  useEffect(() => {
    const running = restStore.getState().timer;
    if (!running || !loaded) return;
    const { restExercises: exercises, unit: scheduledUnit } = latest.current;
    void scheduleRestNotification(running.endsAt, nextUp(exercises, running.set.exerciseIndex, scheduledUnit));
  }, [endsAt, loaded, restStore]);

  function openMenu() {
    setRoutineName(findInProgressWorkout()?.routineName ?? null);
    setDiscarding(true);
  }

  /** Deletes the workout and returns to where it started (the root when there is nowhere to go back to). */
  function confirmDiscard() {
    restStore.getState().clear();
    discardWorkout(Number(idParam));
    haptic("discardConfirmed");
    setDiscarding(false);
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  const [finishing, setFinishing] = useState<FinishPrompt | null>(null);

  function leave() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  /** Finish: confirms when sets are unchecked or an exercise is skipped, offers Discard when no set is done. */
  function onFinish() {
    if (!workout) return;
    const route = finishRoute(
      workout.exercises.map((e) => e.rows),
      workout.exercises.map((e) => e.name),
    );
    if (route.kind === "sheet") setFinishing(route.prompt);
    else confirmFinish(null);
  }

  function confirmFinish(prompt: FinishPrompt | null) {
    setFinishing(null);
    restStore.getState().clear();
    if (prompt?.kind === "discard") {
      discardWorkout(Number(idParam));
      haptic("discardConfirmed");
      leave();
      return;
    }
    finishWorkout(Number(idParam));
    haptic("finishConfirmed");
    // Replaces the live screen, so the last screen's back lands where the workout started.
    // The first Offer opens when anything was Earned, otherwise the summary.
    if (loadOffers(Number(idParam), unit).length > 0) {
      router.replace({ pathname: "/workout/offer/[id]", params: { id: String(idParam), step: "0" } });
    } else {
      router.replace({ pathname: "/workout/summary/[id]", params: { id: String(idParam) } });
    }
  }

  const exercise = workout?.exercises[current];
  const currentSet = exercise ? currentSetIndex(exercise.rows) : null;
  const last = exercise ? lastColumn(lastExercises[exercise.id] ?? null, exercise.rows.length) : [];
  // The routine exercise's Jump for the unit on screen (2.5 kg / 5 lb until set, and when the routine exercise is gone).
  const jumpKg = exercise ? jumpKgFor(exercise.jumps, unit) : 0;
  // Rows the lifter has not typed or checked follow the unit, rounded down to the step. Display only: nothing is written until a check or an edit.
  const shownRows = exercise ? followUnitRows(exercise.rows, unit, jumpKg) : [];
  // A Target set in the other unit (Settings changed mid-workout) shows rounded down to the current unit's Jump grid, as the rows do.
  const shownTarget = exercise?.target ? inCurrentUnit(exercise.target, exercise.targetUnit ?? unit, { unit, jumpKg }) : null;
  const line = exercise ? targetLine(shownTarget, lastTopKg(lastExercises[exercise.id] ?? null), unit, exercise.loadType, exercise.range) : null;
  const nav = liveNav({
    exercises: (workout?.exercises ?? []).map((e) => ({
      name: e.name,
      rows: e.rows,
      targetLine: e.target
        ? targetText(inCurrentUnit(e.target, e.targetUnit ?? unit, { unit, jumpKg: jumpKgFor(e.jumps, unit) }), unit)
        : null,
    })),
    current,
  });
  // A bodyweight exercise has no weight box: its sets are reps only and save weight 0.
  const bodyweight = exercise?.loadType === "bodyweight";
  // With the Last column hidden, the weight and reps boxes share its freed width.
  const cellWidth = (width: number) => (showPreviousSet ? { width } : { flex: 1 });

  function edit(index: number, change: SetEdit) {
    if (!workout || !exercise) return;
    const rows = editSet(exercise.rows, index, change, unit, jumpKg);
    setWorkout({
      ...workout,
      exercises: workout.exercises.map((e) => (e === exercise ? { ...e, rows } : e)),
    });
  }

  function add() {
    // Read the newest workout, not this render's: a second tap before the re-render must see the first tap's row.
    const base = newest.current;
    const target = base?.exercises.find((e) => e.id === exercise?.id);
    if (!base || !target) return;
    const rows = addSet(target.rows, unit, jumpKg);
    if (rows === target.rows) return;
    haptic("setToggled");
    const next = { ...base, exercises: base.exercises.map((e) => (e === target ? { ...e, rows } : e)) };
    newest.current = next;
    setWorkout(next);
  }

  function toggle(index: number) {
    if (!workout || !exercise) return;
    const row = exercise.rows[index];
    const rows = markSetDone(exercise.rows, index, !row.done, unit, exercise.loadType, jumpKg);
    if (rows === exercise.rows) return;
    haptic("setToggled");
    setDrafts((d) => clearDraft(d, row.setId));
    const exercises = workout.exercises.map((e) => (e === exercise ? { ...e, rows } : e));
    setWorkout({ ...workout, exercises });
    const action = onSetToggled({
      exercises: toRestExercises(exercises, unit),
      set: { exerciseIndex: current, setIndex: index },
      done: !row.done,
      timer: restStore.getState().timer,
      now: Date.now(),
    });
    if (action.kind === "start" || action.kind === "replace") {
      sawRunning.current = true;
      setRestFull(true);
    }
    restStore.getState().apply(action, Number(idParam));
    // The last open set of the Workout: no rest to run, so offer to finish.
    if (!row.done && workoutComplete(toRestExercises(exercises, unit))) setFinishing(allDonePrompt());
  }

  function adjust(deltaSeconds: number) {
    if (restStore.getState().adjust(deltaSeconds, Date.now()).ended) endRest(false);
  }

  const rest = timer ? restRemaining(timer, restNow) : null;
  // The rest takes the whole screen until the lifter folds it into the small panel.
  const fullRest = !!(timer && rest && restFull && workout);
  const clock = workout ? elapsedText(startedAt, now) : "";

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <DiscardWorkoutSheet
        visible={discarding}
        routineName={routineName}
        onConfirm={confirmDiscard}
        onDismiss={() => setDiscarding(false)}
      />
      <FinishWorkoutSheet prompt={finishing} onConfirm={() => confirmFinish(finishing)} onDismiss={() => setFinishing(null)} />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <View
          style={{
            marginTop: insets.top,
            minHeight: minTouch,
            paddingHorizontal: train.side - spacing.sm,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, alignItems: "flex-start" }}>
            <HeaderIcon icon="chevron-down" label="Minimize workout" onPress={leave} />
          </View>
          <Text
            numeric
            accessibilityRole="header"
            accessibilityLabel={workout ? workoutTimeLabel(clock) : undefined}
            style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.lead, letterSpacing: -0.2 }}
          >
            {clock}
          </Text>
          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
            {workout ? (
              <>
                {nav.showFinishPill || fullRest ? <HeaderPillButton label="Finish" accessibilityLabel="Finish workout" onPress={onFinish} /> : null}
                {fullRest ? null : <HeaderIcon icon="ellipsis-horizontal" label="More options" onPress={openMenu} />}
              </>
            ) : null}
          </View>
        </View>
        {fullRest && timer && rest ? (
          <RestScreenBody
            text={rest.text}
            fraction={rest.fraction}
            endsAt={timer.endsAt}
            totalMs={timer.totalMs}
            nextUp={nextUpCard(restExercises, timer.set.exerciseIndex, unit)}
            onAdjust={adjust}
            onSkip={() => endRest(true)}
            onShowSets={() => setRestFull(false)}
          />
        ) : workout && exercise ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: train.side,
              paddingTop: spacing.snug,
              paddingBottom: spacing.xl,
            }}
          >
            <View accessibilityElementsHidden style={{ flexDirection: "row", gap: spacing.xs, marginBottom: spacing.lg }}>
              {nav.segments.map((state, i) => (
                <View
                  key={i}
                  style={{ flex: 1, height: train.segment, borderRadius: radius.pill, backgroundColor: state === "done" ? colors.accent : state === "current" ? colors.ink : colors.track }}
                />
              ))}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 2 }}>
              <Text numeric tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small }}>
                {nav.exerciseText}
              </Text>
              <Text numeric tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small }}>
                {nav.setsText}
              </Text>
            </View>
            <Text
              accessibilityRole="header"
              style={{ paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: train.title, lineHeight: train.titleLine, letterSpacing: -0.9 }}
            >
              {exercise.name}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.snug, marginTop: spacing.snug, paddingHorizontal: 2 }}>
              {line?.same ? null : <Ionicons name="trending-up" size={14} color={colors.accent} />}
              <Text
                numeric
                tone={line?.same ? "ink" : exercise.target ? "accent" : "soft"}
                style={{
                  flex: 1,
                  fontFamily: exercise.target ? fontFamily.bold : fontFamily.regular,
                  fontSize: fontSize.small,
                  lineHeight: 19,
                }}
              >
                {line?.text}
              </Text>
            </View>
            <View
              style={{
                marginTop: spacing.xl - spacing.xs,
                paddingLeft: 14,
                paddingRight: spacing.md,
                borderRadius: radius.panel,
                backgroundColor: colors.card,
              }}
            >
              <View style={{ height: train.setHeader, flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                <Text variant="caption" tone="muted" style={{ width: col.set, fontFamily: fontFamily.medium }}>
                  Set
                </Text>
                {showPreviousSet ? (
                  <Text variant="caption" tone="muted" style={{ flex: 1, fontFamily: fontFamily.medium }}>
                    Last
                  </Text>
                ) : null}
                {bodyweight ? null : (
                  <Text variant="caption" tone="muted" style={{ ...cellWidth(col.weight), textAlign: "center", fontFamily: fontFamily.medium }}>
                    {unit}
                  </Text>
                )}
                <Text variant="caption" tone="muted" style={{ ...cellWidth(col.reps), textAlign: "center", fontFamily: fontFamily.medium }}>
                  Reps
                </Text>
                <View style={{ width: minTouch }} />
              </View>
              {shownRows.map((row, index) => {
                const blocked = !row.done && !canMarkDone(row, exercise.loadType);
                const checkCue = setCheckCue(row.done);
                return (
                  <View
                    key={row.setId}
                    style={{
                      minHeight: train.setRow,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: spacing.sm,
                      borderTopWidth: 1,
                      borderTopColor: colors.hairline,
                    }}
                  >
                    <Text
                      numeric
                      variant="label"
                      tone={row.done ? "muted" : "ink"}
                      style={{
                        width: col.set,
                        ...(setNumberCue(index === currentSet).bold ? { fontFamily: fontFamily.bold } : null),
                        textDecorationLine: setNumberCue(index === currentSet).underline ? "underline" : "none",
                      }}
                    >
                      {index + 1}
                    </Text>
                    {showPreviousSet ? (
                      <Text numeric variant="caption" tone="muted" numberOfLines={1} style={{ flex: 1, fontSize: fontSize.small }}>
                        {lastSetText(last[index], unit, exercise.loadType, jumpKg)}
                      </Text>
                    ) : null}
                    {bodyweight ? null : (
                      <View style={{ ...cellWidth(col.weight), minHeight: minTouch, flexDirection: "row" }}>
                        <NumberField
                          label={setFieldLabel(index + 1, "weight", unit)}
                          keyboardType="decimal-pad"
                          parse={parseWeight}
                          value={weightFieldText(drafts, row, unit)}
                          flat={row.done}
                          onText={(t) => {
                            // Saved exactly as typed, in the unit on screen: never converted or rounded.
                            const w = parseWeight(t);
                            if (w === undefined) return;
                            setDrafts((d) => typeDraft(d, row.setId, t, unit));
                            edit(index, { weight: w, unit });
                          }}
                        />
                      </View>
                    )}
                    <View style={{ ...cellWidth(col.reps), minHeight: minTouch, flexDirection: "row" }}>
                      <NumberField
                        label={setFieldLabel(index + 1, "reps")}
                        keyboardType="number-pad"
                        parse={parseReps}
                        value={String(row.reps)}
                        flat={row.done}
                        onText={(t) => {
                          const r = parseReps(t);
                          if (r !== undefined) edit(index, { reps: r });
                        }}
                      />
                    </View>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityLabel={setRowLabel({
                        number: index + 1,
                        weightText: bodyweight ? null : weightFieldText(drafts, row, unit),
                        unit,
                        reps: row.reps,
                        done: row.done,
                        current: index === currentSet,
                      })}
                      accessibilityHint={blocked ? "Enter a weight first" : undefined}
                      accessibilityState={{ checked: row.done, disabled: blocked }}
                      disabled={blocked}
                      onPress={() => toggle(index)}
                      style={{ width: minTouch, height: minTouch, alignItems: "center", justifyContent: "center", opacity: blocked ? opacity.disabled : 1 }}
                    >
                      <View
                        style={{
                          width: train.checkCircle,
                          height: train.checkCircle,
                          borderRadius: radius.pill,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: checkCue.fill === "accent" ? colors.accent : "transparent",
                          borderWidth: checkCue.ring ? 2 : 0,
                          borderColor: colors.lineStrong,
                        }}
                      >
                        <Ionicons name="checkmark" size={20} color={checkCue.tick === "onAccent" ? colors.onAccent : colors.iconFaint} />
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
            <View style={{ alignSelf: "flex-start", marginTop: spacing.xs }}>
              <AddRow label="Add set" onPress={add} />
            </View>
          </ScrollView>
        ) : workout === null ? (
          <View style={{ padding: spacing.xl }}>
            <Text tone="muted">Workout not found.</Text>
          </View>
        ) : null}
        {timer && rest && !fullRest ? (
          <RestPanel
            text={rest.text}
            fraction={rest.fraction}
            endsAt={timer.endsAt}
            totalMs={timer.totalMs}
            nextUp={nextUp(restExercises, timer.set.exerciseIndex, unit)}
            onAdjust={adjust}
            onSkip={() => endRest(true)}
            docked
          />
        ) : null}
        {workout && exercise && !fullRest ? (
          <LiveBottomBar
            nav={nav}
            onPrevious={() => setCurrent(current - 1)}
            onNext={() => (nav.next.kind === "finish" ? onFinish() : setCurrent(current + 1))}
          />
        ) : null}
      </View>
    </>
  );
}
