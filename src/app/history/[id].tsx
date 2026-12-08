import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SubScreenHeader, Text } from "@/components";
import { PastExerciseRow, PastLegend } from "@/history/PastExerciseRow";
import { usePastWorkout } from "@/history/usePastWorkout";
import { fontFamily, fontSize, lineHeight, radius, routinePage, spacing, useColors } from "@/theme";

/** One finished Workout, read-only: the Routine, date and duration, then each exercise with its Target and done Working sets. */
export default function PastWorkoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = usePastWorkout(Number(id));
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* An unknown id or a Workout in progress shows nothing to read; Back still works. */}
      <SubScreenHeader title={workout?.routineLabel ?? ""} backTo="history" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: routinePage.side, paddingBottom: insets.bottom + spacing.xxl }}>
        {workout?.detail ? (
          <Text tone="muted" style={{ marginTop: spacing.xs, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.label, lineHeight: lineHeight.label }}>
            {workout.detail}
          </Text>
        ) : null}
        {workout && workout.cards.length > 0 && <PastLegend />}
        {workout && workout.cards.length > 0 && (
          <View style={{ marginTop: 16, paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card }}>
            {workout.cards.map((card, index) => (
              <PastExerciseRow key={card.workoutExerciseId} card={card} first={index === 0} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
