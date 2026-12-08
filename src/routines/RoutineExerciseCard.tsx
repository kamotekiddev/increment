import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { AddRow, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, routinePage, spacing, useColors } from "@/theme";

import { Card, CardRow } from "./RoutineChrome";
import type { ExerciseSetup } from "./routineSetup";
import { exerciseEditLabel, setupSubtitle } from "./setupText";

export interface ExerciseCardRow extends ExerciseSetup {
  key: string;
  name: string;
}

export interface RoutineExerciseCardProps {
  rows: readonly ExerciseCardRow[];
  /** Makes each row a button with a chevron (Edit). Without it rows are plain (View, locked). */
  onPress?: (row: ExerciseCardRow) => void;
  /** Something on the right of each row (View's Next time value). */
  trailing?: (row: ExerciseCardRow, index: number) => ReactNode;
  /** Read-only and dimmed: the routine is Locked or its workout is in progress. */
  dim?: boolean;
  /** The shared add row ("Add exercise"), drawn as the card's last row. */
  addRow?: { label: string; onPress: () => void };
}

/** The white card of exercises: name, then "4 sets · 6–8 reps · 2:30 rest". */
export function RoutineExerciseCard({ rows, onPress, trailing, dim, addRow }: RoutineExerciseCardProps) {
  const colors = useColors();
  return (
    <Card dim={dim} style={onPress ? { paddingRight: 14 } : undefined}>
      {rows.map((row, i) => {
        const content = (
          <>
            <View style={{ flex: 1, gap: 2 }}>
              <Text numberOfLines={2} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
                {row.name}
              </Text>
              <Text numeric tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                {setupSubtitle(row)}
              </Text>
            </View>
            {trailing ? trailing(row, i) : null}
            {onPress ? <Ionicons name="chevron-forward" size={16} color={colors.iconFaint} /> : null}
          </>
        );
        const style = { minHeight: routinePage.rowMin, flexDirection: "row" as const, alignItems: "center" as const, gap: spacing.md, paddingVertical: 10 };
        return (
          <CardRow key={row.key} first={i === 0}>
            {onPress ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={exerciseEditLabel(row.name, row)}
                disabled={dim}
                onPress={() => onPress(row)}
                style={({ pressed }) => [style, { opacity: pressed ? opacity.pressed : 1 }]}
              >
                {content}
              </Pressable>
            ) : (
              <View accessible style={style}>
                {content}
              </View>
            )}
          </CardRow>
        );
      })}
      {addRow ? (
        <CardRow first={rows.length === 0}>
          <AddRow label={addRow.label} onPress={addRow.onPress} />
        </CardRow>
      ) : null}
    </Card>
  );
}
