import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { scheduleAutoBackup } from "@/backup/autoBackupRun";
import { summaryClosed, summaryOpened } from "@/backup/autoBackupTrigger";
import { Button, Text } from "@/components";
import { workoutRecordTags, type RecordName } from "@/records/recordsQueries";
import { useUnit } from "@/settings";
import { fontFamily, fontSize, radius, spacing, train, useColors, useLargeText } from "@/theme";
import { formatWeight } from "@/units";
import type { SummaryCard, SummaryHeader } from "@/workout";
import { exerciseCardLabel, summaryStatLabel, summarySubline, targetText, workoutCompleteLabel } from "@/workout";
import { routineLabel } from "@/workout/routineLabel";
import { useSummary } from "@/workout/summaryQueries";

const outcomeLabel: Record<SummaryCard["outcome"], string> = {
  clean: "Clean",
  hold: "Held",
  miss: "Missed",
  baseline: "Baseline",
  deload: "Deload",
};

/** One big number with its small unit over a label; in a row the second and third have a line on their left. */
function Stat({ value, unit, label, spokenUnit, stacked, divided }: { value: string; unit?: string; label: string; spokenUnit?: string; stacked?: boolean; divided?: boolean }) {
  const colors = useColors();
  return (
    <View
      accessible
      accessibilityLabel={summaryStatLabel(label, value, spokenUnit ?? unit)}
      style={{
        flex: stacked ? undefined : 1,
        gap: 2,
        ...(divided && !stacked ? { borderLeftWidth: 1, borderLeftColor: colors.hairline, paddingLeft: 14 } : null),
      }}
    >
      <Text numeric style={{ fontFamily: fontFamily.bold, fontSize: train.stat, lineHeight: train.statLine, letterSpacing: -1.1 }}>
        {value}
        {unit ? (
          <Text tone="muted" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, letterSpacing: 0 }}>
            {` ${unit}`}
          </Text>
        ) : null}
      </Text>
      <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption }}>
        {label}
      </Text>
    </View>
  );
}

/** The title and the three stats, drawn straight on the screen. */
function Header({ title, header }: { title: string; header: SummaryHeader }) {
  const { unit } = useUnit();
  const stacked = useLargeText();
  return (
    <View>
      <View style={{ gap: spacing.xs, paddingHorizontal: 2 }}>
        <Text
          tone="accent"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}
        >
          Workout complete
        </Text>
        <Text
          accessibilityRole="header"
          accessibilityLabel={workoutCompleteLabel(title)}
          style={{ fontFamily: fontFamily.bold, fontSize: fontSize.display, lineHeight: 38, letterSpacing: -1 }}
        >
          {title}
        </Text>
      </View>
      <View style={{ flexDirection: stacked ? "column" : "row", gap: stacked ? spacing.md : 0, marginTop: 22, paddingHorizontal: 2 }}>
        <Stat value={String(header.durationMinutes)} unit="min" spokenUnit="minutes" label="Duration" stacked={stacked} />
        <Stat value={String(header.sets)} label="Sets" stacked={stacked} divided />
        {header.showTotalReps ? (
          <Stat value={String(header.totalReps)} label="Total reps" stacked={stacked} divided />
        ) : (
          // Volume is summed in kg in memory and shown in the lifter's unit to one decimal.
          <Stat value={formatWeight(header.volumeKg, unit, 1)} unit={unit} label="Volume" stacked={stacked} divided />
        )}
      </View>
    </View>
  );
}

/** One exercise of the "Next time" list: name, outcome and reason, any Records, and the next Target. */
function ExerciseRow({ card, records, first }: { card: SummaryCard; records: RecordName[]; first: boolean }) {
  const colors = useColors();
  const { unit } = useUnit();
  const goingUp = card.offer?.accepted === true;
  return (
    <View
      accessible
      accessibilityLabel={exerciseCardLabel({
        name: card.name,
        outcomeText: outcomeLabel[card.outcome],
        records,
        line: card.line,
        nextText: card.next ? targetText(card.next, unit) : null,
      })}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        minHeight: train.summaryRow,
        paddingVertical: 10,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.hairline,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.lead, lineHeight: 21 }}>{card.name}</Text>
        <Text numeric tone={card.outcome === "clean" ? "accent" : "muted"} style={{ fontSize: fontSize.small, lineHeight: 18 }}>
          {summarySubline(outcomeLabel[card.outcome], card.line)}
        </Text>
        {records.length > 0 ? (
          <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.caption, lineHeight: 16 }}>
            {records.join(" · ")}
          </Text>
        ) : null}
      </View>
      <Text
        tone={goingUp ? "accent" : "ink"}
        style={{ flexShrink: 0, maxWidth: "45%", textAlign: "right", fontFamily: fontFamily.bold, fontSize: fontSize.lead, lineHeight: 21, letterSpacing: -0.3 }}
      >
        {card.next ? targetText(card.next, unit) : "No Target yet"}
      </Text>
    </View>
  );
}

export default function WorkoutSummaryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { unit } = useUnit();
  const loaded = useSummary(Number(id), unit);
  // Finish has already written the finish timestamps, so the Workout counts as finished here. Nothing is stored.
  const tags = useMemo(() => workoutRecordTags(Number(id)), [id]);

  // No automatic backup runs while the summary is open; closing it (Done, back or swipe) is the "workout finished" moment.
  useEffect(() => {
    summaryOpened();
    return () => {
      summaryClosed();
      scheduleAutoBackup("workout-finished");
    };
  }, []);

  /** Returns to where the workout started (the root when there is nowhere to go back to). */
  function done() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      {loaded ? (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: train.side,
            paddingTop: insets.top + spacing.xl,
            paddingBottom: spacing.xl,
          }}
        >
          <Header title={routineLabel(loaded.title)} header={loaded.summary.header} />
          <Text
            tone="muted"
            accessibilityRole="header"
            style={{ marginTop: spacing.xl + spacing.xs, marginBottom: spacing.sm, paddingHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small }}
          >
            Next time
          </Text>
          <View style={{ paddingHorizontal: spacing.lg, borderRadius: radius.panel, backgroundColor: colors.card }}>
            {loaded.summary.cards.map((card, i) => (
              <ExerciseRow key={card.workoutExerciseId} card={card} records={tags[card.workoutExerciseId] ?? []} first={i === 0} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={{ flex: 1, padding: spacing.xl, paddingTop: insets.top + spacing.xl }}>
          <Text tone="muted">Workout not found.</Text>
        </View>
      )}
      <View style={{ paddingHorizontal: train.side, paddingTop: spacing.md, paddingBottom: insets.bottom + spacing.lg }}>
        <Button label="Done" stretch onPress={done} />
      </View>
    </View>
  );
}
