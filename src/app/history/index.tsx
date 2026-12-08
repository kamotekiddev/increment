import { router } from "expo-router";
import { SectionList, View } from "react-native";

import { SubScreenHeader, Text } from "@/components";
import { HistoryEmpty } from "@/history/HistoryEmpty";
import { workoutCountText } from "@/history/historyText";
import { HistoryListRow } from "@/history/HistoryListRow";
import { useWorkoutHistory } from "@/history/useWorkoutHistory";
import { fontFamily, fontSize, lineHeight, routinePage, spacing, useColors } from "@/theme";

/** Every finished Workout, newest first, under month titles. Read-only; a row opens Past workout. */
export default function HistoryScreen() {
  const colors = useColors();
  const sections = useWorkoutHistory();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SectionList
        sections={sections ?? []}
        keyExtractor={(row) => String(row.workoutId)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xxl * 2 }}
        ListHeaderComponent={
          <SubScreenHeader title="Workout history" backTo="progress" onBack={() => router.back()} />
        }
        ListEmptyComponent={sections === undefined ? undefined : <HistoryEmpty />}
        renderSectionHeader={({ section }) => (
          <View
            accessible
            accessibilityRole="header"
            accessibilityLabel={section.header}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginTop: 18,
              marginBottom: spacing.sm,
              marginHorizontal: routinePage.side + 2,
            }}
          >
            <Text tone="muted" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
              {section.title}
            </Text>
            <Text numeric tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
              {workoutCountText(section.data.length)}
            </Text>
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <HistoryListRow
            row={item}
            first={index === 0}
            last={index === section.data.length - 1}
            onPress={() => router.push({ pathname: "/history/[id]", params: { id: String(item.workoutId) } })}
          />
        )}
      />
    </View>
  );
}
