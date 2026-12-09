import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, libraryPage, spacing, useColors } from "@/theme";

import type { DetailStat } from "./exerciseStats";

/** Two or three figures side by side under the muscle pills, divided by a hairline. */
export function StatsRow({ stats }: { stats: DetailStat[] }) {
  const colors = useColors();
  return (
    <View accessible accessibilityLabel={stats.map((s) => `${s.label} ${s.value}${s.unit ? ` ${s.unit}` : ""}`).join(", ")} style={{ flexDirection: "row", paddingHorizontal: 2 }}>
      {stats.map((stat, index) => (
        <View
          key={stat.label}
          style={{ flex: 1, gap: 2, paddingLeft: index === 0 ? 0 : spacing.md, borderLeftWidth: index === 0 ? 0 : 1, borderLeftColor: colors.hairline }}
        >
          <Text tone="muted" style={{ fontSize: fontSize.caption }}>
            {stat.label}
          </Text>
          <Text numeric style={{ fontFamily: fontFamily.bold, fontSize: libraryPage.statSize, lineHeight: libraryPage.statLine, letterSpacing: -0.4 }}>
            {stat.value}
            {stat.unit ? (
              <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption }}>
                {` ${stat.unit}`}
              </Text>
            ) : null}
          </Text>
        </View>
      ))}
    </View>
  );
}
