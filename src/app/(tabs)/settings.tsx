import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import { DeveloperCard } from "@/settings/DeveloperCard";
import { ProCard } from "@/settings/ProCard";
import { ReminderCard } from "@/settings/ReminderCard";
import { UnitCard } from "@/settings/UnitCard";
import { WorkoutCard } from "@/settings/WorkoutCard";
import { YourDataRow } from "@/settings/YourDataRow";
import { fontFamily, spacing, textStyle, useColors } from "@/theme";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + spacing.xl }}>
      <Text accessibilityRole="header" style={[textStyle.screenTitle, { fontFamily: fontFamily.bold, paddingHorizontal: spacing.xl }]}>
        Settings
      </Text>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxl * 4, gap: spacing.lg }}>
        <ProCard />
        <UnitCard />
        <WorkoutCard />
        <ReminderCard />
        <YourDataRow />
        {__DEV__ ? <DeveloperCard /> : null}
      </ScrollView>
    </View>
  );
}
