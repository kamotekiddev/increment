import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { BottomSheet, Button, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, radius, spacing, useColors } from "@/theme";

import { chooserLabel, chooserNote, type ChooserRow } from "./routineChooser";

export interface RoutineChooserSheetProps {
  visible: boolean;
  exerciseName: string;
  /** Undefined until the routines have loaded. */
  rows: ChooserRow[] | undefined;
  onPick: (routineId: number) => void;
  onDismiss: () => void;
}

/** "Add to routine" on Exercise detail: the routines, each picked to open its Edit screen with the exercise added. */
export function RoutineChooserSheet({ visible, exerciseName, rows, onPick, onDismiss }: RoutineChooserSheetProps) {
  const colors = useColors();
  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      <View style={{ gap: spacing.xs }}>
        <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.4 }}>
          Add to routine
        </Text>
        <Text tone="muted" style={{ fontSize: fontSize.label, lineHeight: 21 }}>
          {rows && rows.length === 0 ? "You have no routines yet. Make one in the Routines tab, then add " + exerciseName + "." : `Pick where ${exerciseName} goes. You set its sets and reps next.`}
        </Text>
      </View>
      {rows && rows.length > 0 ? (
        <View style={{ borderRadius: radius.panel, backgroundColor: colors.card, paddingHorizontal: spacing.lg }}>
          {rows.map((row, index) => {
            const note = chooserNote(row.state);
            const disabled = row.state !== "open";
            return (
              <Pressable
                key={row.id}
                accessibilityRole="button"
                accessibilityLabel={chooserLabel(row)}
                accessibilityState={{ disabled }}
                disabled={disabled}
                onPress={() => onPick(row.id)}
                style={({ pressed }) => ({
                  minHeight: 60,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.md,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderTopColor: colors.hairline,
                  opacity: disabled ? opacity.disabled : pressed ? opacity.pressed : 1,
                })}
              >
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{row.name}</Text>
                  <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
                    {row.detail}
                  </Text>
                </View>
                {note ? (
                  <Text tone="muted" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>
                    {note}
                  </Text>
                ) : (
                  <Ionicons name="chevron-forward" size={16} color={colors.iconFaint} />
                )}
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <Button label="Cancel" variant="secondary" large onPress={onDismiss} />
    </BottomSheet>
  );
}
