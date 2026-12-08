import { router } from "expo-router";
import { View } from "react-native";

import { Button, Text } from "@/components";
import { fontFamily, fontSize, progressPage, spacing } from "@/theme";

/** History with no finished Workout: a centered heading, a hint and a Go to Today button. */
export function HistoryEmpty() {
  return (
    <View style={{ flex: 1, minHeight: progressPage.historyEmptyMin, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.md, paddingBottom: progressPage.historyEmptyBottom }}>
      <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.screen, lineHeight: 30, letterSpacing: -0.7, textAlign: "center" }}>
        No workouts yet
      </Text>
      <Text tone="muted" style={{ marginTop: spacing.sm, fontSize: fontSize.body, lineHeight: 23, textAlign: "center" }}>
        Finish a workout and it shows up here.
      </Text>
      <View style={{ marginTop: spacing.lg }}>
        <Button label="Go to Today" onPress={() => router.navigate("/")} />
      </View>
    </View>
  );
}
