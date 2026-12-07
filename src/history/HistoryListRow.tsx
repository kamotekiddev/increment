import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { Text } from "@/components";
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

/** One finished Workout on History: the date in accent on the left, the Routine and `5 exercises · 48 min` beside it, a chevron. */
export function HistoryListRow({ row, first, last, onPress }: HistoryListRowProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${row.dateLabel}, ${row.routineLabel}, ${row.detail}`}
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
          gap: 10,
          borderTopWidth: first ? 0 : 1,
          borderTopColor: colors.line,
        }}
      >
        <Text tone="accent" style={{ minWidth: progressPage.historyDate, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
          {row.dateLabel}
        </Text>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
            {row.routineLabel}
          </Text>
          <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.detail }}>
            {row.detail}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.iconFaint} />
      </View>
    </Pressable>
  );
}
