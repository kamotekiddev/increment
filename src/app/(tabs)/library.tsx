import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import { newExerciseParams } from "@/library/createFlow";
import { ExerciseBrowser } from "@/library/ExerciseBrowser";
import { useSaveButtonKind } from "@/library/useSaveButtonKind";
import { useExercises, useRoutineCounts } from "@/library/exerciseQueries";
import { fontFamily, fontSize, libraryPage, opacity, radius, routinePage, spacing, useColors } from "@/theme";

export default function LibraryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const exercises = useExercises();
  const routineCounts = useRoutineCounts();
  const showProTag = useSaveButtonKind() === "unlock";

  const topBar = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Text
        accessibilityRole="header"
        style={{ paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
      >
        Library
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={showProTag ? "Create custom exercise, Pro" : "Create custom exercise"}
        onPress={() => router.push("/exercise/new")}
        hitSlop={spacing.sm}
        style={({ pressed }) => ({
          height: libraryPage.createHeight,
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.snug,
          paddingLeft: spacing.md,
          paddingRight: 10,
          borderRadius: radius.sm,
          backgroundColor: colors.accent,
          opacity: pressed ? opacity.pressed : 1,
        })}
      >
        <Text tone="onAccent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
          Create
        </Text>
        {showProTag ? (
          <View style={{ paddingHorizontal: spacing.snug, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: colors.accentTint }}>
            <Text tone="accent" style={{ fontSize: libraryPage.createTag, lineHeight: libraryPage.createTagLine }}>
              Pro
            </Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing.sm }}>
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
