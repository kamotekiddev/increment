import { View } from "react-native";

import { Button, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, spacing } from "@/theme";

/** "No exercises yet" in the middle of the page, with the primary Add exercises button. */
export function EmptyExercises({ onAdd, disabled = false }: { onAdd: () => void; disabled?: boolean }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: spacing.xxl * 2, paddingHorizontal: spacing.md }}>
      <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.screen, lineHeight: 30, letterSpacing: -0.7, textAlign: "center" }}>
        No exercises yet
      </Text>
      <Text tone="muted" style={{ marginTop: spacing.sm, fontSize: fontSize.body, lineHeight: lineHeight.body + 2, textAlign: "center" }}>
        Pick from the library or create your own.
      </Text>
      <View style={{ alignSelf: "stretch", marginTop: 28 }}>
        <Button label="Add exercises" icon="add" stretch disabled={disabled} onPress={onAdd} />
      </View>
    </View>
  );
}
