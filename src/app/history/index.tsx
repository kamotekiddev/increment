import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Pressable, SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import { HistoryEmpty } from "@/history/HistoryEmpty";
import { HistoryListRow } from "@/history/HistoryListRow";
import { useWorkoutHistory } from "@/history/useWorkoutHistory";
import { fontFamily, fontSize, lineHeight, opacity, routinePage, spacing, useColors } from "@/theme";

/** Every finished Workout, newest first, under month titles. Read-only; a row opens Past workout. */
export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const sections = useWorkoutHistory();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SectionList
        sections={sections ?? []}
        keyExtractor={(row) => String(row.workoutId)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xxl * 2 }}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top + spacing.sm, paddingHorizontal: routinePage.side }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to progress"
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
              History
            </Text>
          </View>
        }
        ListEmptyComponent={sections === undefined ? undefined : <HistoryEmpty />}
        renderSectionHeader={({ section }) => (
          <Text
            tone="muted"
            accessibilityRole="header"
            style={{
              marginTop: 18,
              marginBottom: spacing.sm,
              marginHorizontal: routinePage.side + 2,
              fontFamily: fontFamily.semibold,
              fontSize: fontSize.small,
              lineHeight: lineHeight.subtitle,
            }}
          >
            {section.title}
          </Text>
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
