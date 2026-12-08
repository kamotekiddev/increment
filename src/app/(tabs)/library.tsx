import { router } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderPillButton, Text } from "@/components";
import { newExerciseParams } from "@/library/createFlow";
import { ExerciseBrowser } from "@/library/ExerciseBrowser";
import { useExercises, useRoutineCounts } from "@/library/exerciseQueries";
import { fontFamily, routinePage, spacing, useColors } from "@/theme";

export default function LibraryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const exercises = useExercises();
  const routineCounts = useRoutineCounts();

  const topBar = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Text
        accessibilityRole="header"
        style={{ paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
      >
        Library
      </Text>
      <HeaderPillButton label="Create" accessibilityLabel="Create exercise" pro onPress={() => router.push("/exercise/new")} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing.md }}>
      <ExerciseBrowser
        exercises={exercises}
        routineCounts={routineCounts}
        topBar={topBar}
        onCreate={(name) => router.push(name ? { pathname: "/exercise/new", params: newExerciseParams(name) } : "/exercise/new")}
        onSelect={(exercise) => router.push({ pathname: "/exercise/[id]", params: { id: String(exercise.id) } })}
      />
    </View>
  );
}
