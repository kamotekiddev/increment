import { router } from "expo-router";
import { TabList, TabSlot, TabTrigger, Tabs } from "expo-router/ui";
import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TabButton } from "@/components/TabButton";
import { useProUnlockedOnLaunch } from "@/pro";
import { spacing, train, useColors } from "@/theme";
import { InProgressBar } from "@/workout/InProgressBar";
import { useInProgressOnFocus, useNow } from "@/workout/inProgressQueries";
import { useResumeOnLaunch } from "@/workout/resumeQueries";

/** Tab bar height before it is measured: a tab, its top padding, the 1 pt top border and a bottom margin. */
const TAB_LIST_HEIGHT = train.tabItem + train.tabPadTop + spacing.xl;

export default function TabsLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  useResumeOnLaunch();
  // After the resume check, with the same 12-hour test: an owed Pro unlocked waits for a resumed workout.
  useProUnlockedOnLaunch();
  const workout = useInProgressOnFocus();
  const now = useNow(workout !== null);
  const [tabHeight, setTabHeight] = useState(TAB_LIST_HEIGHT);
  return (
    <Tabs>
      <TabSlot />
      {workout ? (
        <View
          style={{
            position: "absolute",
            bottom: tabHeight,
            left: 0,
            right: 0,
          }}
        >
          <InProgressBar
            workout={workout}
            now={now}
            onPress={() => router.push({ pathname: "/workout/[id]", params: { id: String(workout.id) } })}
          />
        </View>
      ) : null}
      <TabList
        onLayout={(e) => setTabHeight(e.nativeEvent.layout.height)}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: "row",
          alignItems: "flex-start",
          paddingTop: train.tabPadTop,
          paddingHorizontal: spacing.sm,
          paddingBottom: Math.max(insets.bottom, spacing.sm),
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.line,
        }}
      >
        <TabTrigger name="index" href="/" asChild>
          <TabButton icon="calendar-outline" label="Today" />
        </TabTrigger>
        <TabTrigger name="library" href="/library" asChild>
          <TabButton icon="search-outline" label="Library" />
        </TabTrigger>
        <TabTrigger name="routines" href="/routines" asChild>
          <TabButton icon="list-outline" label="Routines" />
        </TabTrigger>
        <TabTrigger name="progress" href="/progress" asChild>
          <TabButton icon="stats-chart-outline" label="Progress" />
        </TabTrigger>
        <TabTrigger name="settings" href="/settings" asChild>
          <TabButton icon="settings-outline" label="Settings" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}
