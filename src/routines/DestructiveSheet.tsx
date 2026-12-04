import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";

import { BottomSheet, Button, Text } from "@/components";
import { fontFamily, fontSize, radius, spacing, useColors } from "@/theme";

export interface DestructiveSheetProps {
  visible: boolean;
  title: string;
  body: string;
  /** The red button, e.g. "Delete routine" or "Remove". */
  confirmLabel: string;
  /** A red box under the text, for what is lost for good (Delete exercise). */
  warning?: string | null;
  /** Greys out the red button, e.g. while a Workout in progress blocks the action. */
  confirmDisabled?: boolean;
  /** The routine screens' look (frames `RoutineDelete`, `RoutineRemove`): left-aligned text, no icon, a plain Cancel link. */
  plain?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

/** The confirmation used before deleting a routine or removing an exercise: trash icon, text, red action, Cancel. */
export function DestructiveSheet({ visible, title, body, confirmLabel, warning, confirmDisabled, plain, onConfirm, onDismiss }: DestructiveSheetProps) {
  const colors = useColors();
  if (plain) {
    return (
      <BottomSheet visible={visible} onDismiss={onDismiss}>
        <View style={{ gap: spacing.sm }}>
          <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.4 }}>
            {title}
          </Text>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: 22 }}>
            {body}
          </Text>
          {warning ? (
            <Text accessibilityRole="alert" style={{ color: colors.danger, fontSize: fontSize.label, lineHeight: 21 }}>
              {warning}
            </Text>
          ) : null}
        </View>
        <View style={{ gap: spacing.xs }}>
          <Button label={confirmLabel} variant="danger" large disabled={confirmDisabled} onPress={onConfirm} />
          <Button label="Cancel" variant="secondary" large onPress={onDismiss} />
        </View>
      </BottomSheet>
    );
  }
  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      <View style={{ alignItems: "center", gap: spacing.md, paddingTop: spacing.md }}>
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.dangerTint,
          }}
        >
          <Ionicons name="trash-outline" size={28} color={colors.danger} />
        </View>
        <Text variant="title" style={{ fontSize: fontSize.titleLg, textAlign: "center" }}>
          {title}
        </Text>
        <Text tone="muted" style={{ textAlign: "center" }}>
          {body}
        </Text>
      </View>
      {warning ? (
        <View style={{ backgroundColor: colors.dangerTint, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md }}>
          <Text variant="label" style={{ color: colors.danger, fontSize: fontSize.small }}>
            {warning}
          </Text>
        </View>
      ) : null}
      <Button label={confirmLabel} variant="danger" large disabled={confirmDisabled} onPress={onConfirm} />
      <Button label="Cancel" variant="secondary" large onPress={onDismiss} />
    </BottomSheet>
  );
}
