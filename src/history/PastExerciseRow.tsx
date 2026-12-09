import { View } from "react-native";

import { Tag, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, progressPage, radius, spacing, useColors } from "@/theme";

import type { PastExerciseCard } from "./historyQueries";

export interface PastExerciseRowProps {
  card: PastExerciseCard;
  /** Every row but the first draws a divider above. */
  first: boolean;
}

/** One exercise of a Past workout: its name, a New record tag and Target, and a chip per done Working set, coloured by hit or below target. */
export function PastExerciseRow({ card, first }: PastExerciseRowProps) {
  const colors = useColors();
  return (
    <View
      style={{
        gap: spacing.sm,
        paddingVertical: spacing.md,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.hairline,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
          {card.name}
        </Text>
        {card.newRecord ? <Tag kind="record" label="New record" /> : null}
        <View style={{ flex: 1 }} />
        {card.target !== null && (
          <Text numeric tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.caption }}>
            {card.target}
          </Text>
        )}
      </View>
      {card.sets.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {card.sets.map((set, index) => {
            const hit = set.verdict === "hit";
            return (
              <View
                key={index}
                accessible
                accessibilityLabel={set.description}
                style={{
                  width: progressPage.setChipWidth,
                  minHeight: progressPage.setChipHeight,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: radius.sm - 2,
                  backgroundColor: hit ? colors.accentTint : colors.bg,
                }}
              >
                <Text
                  numeric
                  tone={hit ? "accent" : "muted"}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}
                >
                  {set.text}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

/** The Hit target / Below target legend above the exercises. */
export function PastLegend() {
  const colors = useColors();
  const items = [
    { label: "Hit target", fill: colors.accentTint, edge: colors.accentLayer2 },
    { label: "Below target", fill: colors.bg, edge: colors.lineStrong },
  ];
  return (
    <View accessible accessibilityLabel="Hit target, below target" style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.sm, marginHorizontal: 2 }}>
      {items.map((item) => (
        <View key={item.label} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: item.fill, borderWidth: 1, borderColor: item.edge }} />
          <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.caption }}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
