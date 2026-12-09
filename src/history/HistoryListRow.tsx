import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { Tag, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, progressPage, radius, routinePage, useColors } from "@/theme";

import type { HistoryRow } from "./historyQueries";

export interface HistoryListRowProps {
  row: HistoryRow;
  /** First and last row of its month round the card's top and bottom; the rest draw a divider above. */
  first: boolean;
  last: boolean;
  /** Opens Past workout for this Workout. */
  onPress: () => void;
}

/** One finished Workout on History: a date tile (weekday over day number), the Routine and `5 exercises · 48 min`, a record tag and a chevron. */
export function HistoryListRow({ row, first, last, onPress }: HistoryListRowProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={row.label}
      onPress={onPress}
      style={({ pressed }) => ({
        marginHorizontal: routinePage.side,
        paddingLeft: routinePage.side,
        paddingRight: 14,
        backgroundColor: colors.card,
        borderTopLeftRadius: first ? radius.panel : 0,
        borderTopRightRadius: first ? radius.panel : 0,
        borderBottomLeftRadius: last ? radius.panel : 0,
        borderBottomRightRadius: last ? radius.panel : 0,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <View
        style={{
          minHeight: progressPage.historyRow,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          borderTopWidth: first ? 0 : 1,
          borderTopColor: colors.hairline,
        }}
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ width: progressPage.historyTile, alignItems: "center", paddingVertical: 4 }}
        >
          <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption, lineHeight: lineHeight.caption }}>
            {row.weekday}
          </Text>
          <Text numeric style={{ fontFamily: fontFamily.bold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{row.day}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
            {row.routineLabel}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text numeric tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.detail }}>
              {row.detail}
            </Text>
            {row.recordTag ? <Tag kind="record" label={row.recordTag} /> : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.iconFaint} />
      </View>
    </Pressable>
  );
}
