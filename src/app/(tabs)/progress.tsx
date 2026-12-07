import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import { useIsPro } from "@/pro";
import { ExercisePicker } from "@/progress/ExercisePicker";
import { EmptyRecordsCard, FirstRecordCard } from "@/progress/FirstRecordCard";
import { useUnit } from "@/settings/useUnit";
import { progressPro } from "@/progress/proTap";
import { ProgressHero } from "@/progress/ProgressHero";
import { RecordsCard } from "@/progress/RecordsCard";
import { useExerciseProgress } from "@/progress/useExerciseProgress";
import { fontFamily, fontSize, minTouch, opacity, routinePage, spacing, useColors } from "@/theme";

/** The Progress tab: the exercise pill, its hero card and its Records card. */
export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const progress = useExerciseProgress();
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
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text
            accessibilityRole="header"
            style={{ paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
          >
            Progress
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="History"
            onPress={() => router.push("/history")}
            style={({ pressed }) => ({ minHeight: minTouch, justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
          >
            <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.label }}>
              History
            </Text>
          </Pressable>
        </View>
        {progress ? (
          <>
            <ExercisePicker exerciseId={progress.exerciseId} name={progress.name} />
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
      </ScrollView>
    </View>
  );
}
