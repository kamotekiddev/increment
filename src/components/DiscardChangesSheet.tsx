import { View } from "react-native";

import { fontFamily, fontSize, spacing } from "@/theme";

import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { Text } from "./Text";

export interface DiscardChangesSheetProps {
  visible: boolean;
  /** Keep editing, or the sheet dismissed: stay on the screen. */
  onKeep: () => void;
  /** Throw the changes away and leave. */
  onDiscard: () => void;
}

/** The one "Discard changes?" sheet shown by the close (✕) and the Android back gesture of an editing screen with unsaved changes. */
export function DiscardChangesSheet({ visible, onKeep, onDiscard }: DiscardChangesSheetProps) {
  return (
    <BottomSheet visible={visible} onDismiss={onKeep}>
      <View style={{ gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.4 }}>
          Discard changes?
        </Text>
        <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: 22 }}>
          {"Your changes won't be saved."}
        </Text>
      </View>
      <View style={{ gap: spacing.xs }}>
        <Button label="Keep editing" large onPress={onKeep} />
        <Button label="Discard" variant="dangerText" large onPress={onDiscard} />
      </View>
    </BottomSheet>
  );
}
