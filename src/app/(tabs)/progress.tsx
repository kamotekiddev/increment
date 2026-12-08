import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NavigationRow, Text } from "@/components";
import { useIsPro } from "@/pro";
import { ExercisePicker } from "@/progress/ExercisePicker";
import { historyRowText } from "@/progress/progressChips";
import { useProgressExtras } from "@/progress/useProgressExtras";
import { EmptyRecordsCard, FirstRecordCard } from "@/progress/FirstRecordCard";
import { useUnit } from "@/settings/useUnit";
import { progressPro } from "@/progress/proTap";
import { ProgressHero } from "@/progress/ProgressHero";
import { RecordsCard } from "@/progress/RecordsCard";
import { useExerciseProgress } from "@/progress/useExerciseProgress";
import { fontFamily, routinePage, spacing, useColors } from "@/theme";

/** The Progress tab: the title, the exercise chip row, the hero, the Records list and the Workout history row. */
export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const progress = useExerciseProgress();
  const extras = useProgressExtras();
  const isPro = useIsPro();
  const { unit } = useUnit();
  // A free tap opens the Paywall. Buying returns here (Pro unlocked's "Start using Pro" dismisses back); nothing opens by itself.
  const pro = progressPro(isPro);
  const onLockedTap = () => {
    if (pro.chartTap) router.push(pro.chartTap);
  };
  const openAllRecords = () => router.push(pro.allRecords);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingHorizontal: routinePage.side,
          paddingBottom: routinePage.pinnedClearance + spacing.xxl,
        }}
      >
        <Text
          accessibilityRole="header"
          style={{ paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
        >
          Progress
        </Text>
        {progress ? (
          <>
            <ExercisePicker exerciseId={progress.exerciseId} name={progress.name} exercises={extras.exercises} />
            {progress.hero ? (
              <>
                <ProgressHero
                  hero={progress.hero}
                  onProPress={onLockedTap}
                  liveChart={pro.chart === "live" ? { exerciseId: progress.exerciseId, unit, loadType: progress.loadType } : undefined}
                />
                <RecordsCard rows={progress.records} isPro={isPro} onSeeAll={openAllRecords} />
              </>
            ) : (
              <>
                <FirstRecordCard exerciseName={progress.name} bodyweight={progress.loadType === "bodyweight"} />
                <EmptyRecordsCard rows={progress.records} />
              </>
            )}
          </>
        ) : progress === null ? (
          <Text tone="muted">No workouts yet.</Text>
        ) : null}
        <View style={{ marginTop: spacing.xl }}>
          <NavigationRow
            label="Workout history"
            icon="calendar-outline"
            detail={historyRowText(extras.lastWorkoutDate)}
            onPress={() => router.push("/history")}
          />
        </View>
      </ScrollView>
    </View>
  );
}
