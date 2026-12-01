import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { scheduleAutoBackup } from "@/backup/autoBackupRun";
import { summaryClosed, summaryOpened } from "@/backup/autoBackupTrigger";
import { Button, Card, Pill, Text } from "@/components";
import { workoutRecordTags, type RecordName } from "@/records/recordsQueries";
import { useUnit } from "@/settings";
import { fontFamily, fontSize, radius, spacing, useColors, useLargeText } from "@/theme";
import { formatWeight } from "@/units";
import type { SummaryCard, SummaryHeader } from "@/workout";
import { exerciseCardLabel, summaryStatLabel, targetText, workoutCompleteLabel } from "@/workout";
import { routineLabel } from "@/workout/routineLabel";
import { useSummary } from "@/workout/summaryQueries";

const outcomeLabel: Record<SummaryCard["outcome"], string> = {
  clean: "Clean",
  hold: "Held",
  miss: "Missed",
  baseline: "Baseline",
  deload: "Deload",
};

/** One big number with its small unit under a label, in the header card. */
function Stat({ value, unit, label, spokenUnit, stacked }: { value: string; unit?: string; label: string; spokenUnit?: string; stacked?: boolean }) {
  return (
    <View accessible accessibilityLabel={summaryStatLabel(label, value, spokenUnit ?? unit)} style={{ flex: stacked ? undefined : 1, gap: 2 }}>
      <Text tone="onAccent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.screen, letterSpacing: -0.7 }}>
        {value}
        {unit ? <Text tone="onAccent" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small }}>{unit}</Text> : null}
      </Text>
      <Text variant="caption" tone="onAccent">
        {label}
      </Text>
    </View>
  );
}

function HeaderCard({ title, header }: { title: string; header: SummaryHeader }) {
  const colors = useColors();
  const { unit } = useUnit();
  const stacked = useLargeText();
  return (
    <View style={{ backgroundColor: colors.accent, borderRadius: radius.card, padding: spacing.xl, gap: spacing.lg }}>
      <View style={{ gap: spacing.xs }}>
        <Text
          tone="onAccent"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={{ fontFamily: fontFamily.medium, fontSize: fontSize.label }}
        >
          Workout complete
        </Text>
        <Text
          accessibilityRole="header"
          accessibilityLabel={workoutCompleteLabel(title)}
          tone="onAccent"
          style={{ fontFamily: fontFamily.bold, fontSize: fontSize.heading, letterSpacing: -0.8 }}
        >
          {title}
        </Text>
      </View>
      <View style={{ flexDirection: stacked ? "column" : "row", gap: stacked ? spacing.md : spacing.sm }}>
        <Stat value={String(header.durationMinutes)} unit="m" spokenUnit="minutes" label="Duration" stacked={stacked} />
        <Stat value={String(header.sets)} label="Sets" stacked={stacked} />
        {header.showTotalReps ? (
          <Stat value={String(header.totalReps)} label="Total reps" stacked={stacked} />
        ) : (
          // Volume is summed in kg in memory and shown in the lifter's unit to one decimal.
          <Stat value={formatWeight(header.volumeKg, unit, 1)} unit={unit} label="Volume" stacked={stacked} />
        )}
      </View>
    </View>
  );
}

function ExerciseCard({ card, records }: { card: SummaryCard; records: RecordName[] }) {
  const { unit } = useUnit();
  return (
    <Card
      accessible
      accessibilityLabel={exerciseCardLabel({
        name: card.name,
        outcomeText: outcomeLabel[card.outcome],
        records,
        line: card.line,
        nextText: card.next ? targetText(card.next, unit) : null,
      })}
      style={{ borderRadius: radius.card, gap: spacing.md }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: spacing.md }}>
        <Text variant="label" style={{ flex: 1, fontSize: fontSize.body }}>
          {card.name}
        </Text>
        {/* The outcome pill and any record pills share one wrapping, right-aligned group. */}
        <View style={{ flexShrink: 1, maxWidth: "55%", flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: spacing.xs }}>
          {records.map((name) => (
            <Pill key={name} label={name} />
          ))}
          <Pill label={outcomeLabel[card.outcome]} tone={card.outcome === "clean" ? "progress" : "neutral"} />
        </View>
      </View>
      <Text tone="muted" style={{ fontSize: fontSize.small }}>
        {card.line}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text variant="caption" tone="muted" style={{ fontFamily: fontFamily.medium }}>
          Next time
        </Text>
        <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.lead, letterSpacing: -0.3 }}>
          {card.next ? targetText(card.next, unit) : "No Target yet"}
        </Text>
      </View>
    </Card>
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
            paddingHorizontal: spacing.xl,
            paddingTop: insets.top + spacing.lg,
            paddingBottom: spacing.xl,
            gap: spacing.md,
          }}
        >
          <HeaderCard title={routineLabel(loaded.title)} header={loaded.summary.header} />
          {loaded.summary.cards.map((card) => (
            <ExerciseCard key={card.workoutExerciseId} card={card} records={tags[card.workoutExerciseId] ?? []} />
          ))}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, padding: spacing.xl, paddingTop: insets.top + spacing.xl }}>
          <Text tone="muted">Workout not found.</Text>
        </View>
      )}
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: insets.bottom + spacing.lg }}>
        <Button label="Done" large onPress={done} />
      </View>
    </View>
  );
}
