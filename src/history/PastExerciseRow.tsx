import { View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, lineHeight, progressPage, radius, spacing, useColors } from "@/theme";

import type { PastExerciseCard } from "./historyQueries";

export interface PastExerciseRowProps {
  card: PastExerciseCard;
  /** Every row but the first draws a divider above. */
  first: boolean;
}

/** One exercise of a Past workout: its name and Target, and a chip per done Working set. */
export function PastExerciseRow({ card, first }: PastExerciseRowProps) {
  const colors = useColors();
  return (
    <View
      style={{
        gap: spacing.sm,
        paddingVertical: spacing.md,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: spacing.sm }}>
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
          {card.name}
        </Text>
        {card.target !== null && (
          <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.caption }}>
            {card.target}
          </Text>
        )}
      </View>
      {card.chips.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {card.chips.map((chip, index) => (
            <View
              key={index}
              style={{ width: progressPage.setChipWidth, minHeight: progressPage.setChipHeight, alignItems: "center", justifyContent: "center", borderRadius: radius.sm - 2, backgroundColor: colors.bg }}
            >
              <Text tone="muted" numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
                {chip}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
