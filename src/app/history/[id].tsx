import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import { PastExerciseRow } from "@/history/PastExerciseRow";
import { usePastWorkout } from "@/history/usePastWorkout";
import { fontFamily, fontSize, lineHeight, opacity, radius, routinePage, spacing, useColors } from "@/theme";

/** One finished Workout, read-only: the Routine, date and duration, then each exercise with its Target and done Working sets. */
export default function PastWorkoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = usePastWorkout(Number(id));
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: routinePage.side, paddingBottom: insets.bottom + spacing.xxl }}
    >
      {/* An unknown id or a Workout in progress shows nothing to read; Back still works. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to history"
        onPress={() => router.back()}
        style={({ pressed }) => ({
          width: routinePage.topBar,
          height: routinePage.topBar,
          marginLeft: -10,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? opacity.pressed : 1,
        })}
      >
        <Ionicons name="chevron-back" size={24} color={colors.ink} />
      </Pressable>
      <Text
        accessibilityRole="header"
        style={{ marginTop: spacing.md, paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
      >
        {workout?.routineLabel ?? ""}
      </Text>
      {workout?.detail ? (
        <Text tone="accent" style={{ marginTop: spacing.xs, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.label, lineHeight: lineHeight.label }}>
          {workout.detail}
        </Text>
      ) : null}
      {workout && workout.cards.length > 0 && (
        <View style={{ marginTop: 20, paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card }}>
          {workout.cards.map((card, index) => (
            <PastExerciseRow key={card.workoutExerciseId} card={card} first={index === 0} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
