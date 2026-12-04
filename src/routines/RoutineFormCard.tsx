import { View } from "react-native";

import { Input, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, spacing } from "@/theme";

import { DayPicker } from "./DayPicker";
import { Card, CardRow } from "./RoutineChrome";

export interface RoutineFormCardProps {
  name: string;
  onChangeName: (text: string) => void;
  days: number;
  onToggleDay: (index: number) => void;
  placeholder?: string;
  error?: string | null;
  autoFocus?: boolean;
  /** Read-only: the routine is Locked or its workout is in progress. The card is dimmed and takes no input. */
  disabled?: boolean;
}

/** The Name field and the Repeat on days in one white card, as New routine and Edit routine draw them. */
export function RoutineFormCard({ name, onChangeName, days, onToggleDay, placeholder, error, autoFocus, disabled }: RoutineFormCardProps) {
  return (
    <View pointerEvents={disabled ? "none" : "auto"} accessibilityState={{ disabled: !!disabled }}>
      <Card dim={disabled}>
        <CardRow first style={{ paddingVertical: 14, gap: 4 }}>
          <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
            Name
          </Text>
          <Input
            value={name}
            onChangeText={onChangeName}
            placeholder={placeholder}
            accessibilityLabel="Routine name"
            editable={!disabled}
            autoFocus={autoFocus}
            returnKeyType="done"
            style={{ minHeight: 30, padding: 0, paddingHorizontal: 0, paddingVertical: 0, backgroundColor: "transparent", borderWidth: 0, fontFamily: fontFamily.semibold, fontSize: fontSize.input }}
          />
        </CardRow>
        <CardRow style={{ paddingTop: 14, paddingBottom: spacing.lg, gap: 10 }}>
          <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
            Repeat on
          </Text>
          <DayPicker value={days} onToggle={onToggleDay} disabled={disabled} />
        </CardRow>
      </Card>
      {error ? (
        <Text variant="caption" tone="danger" accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ marginTop: spacing.sm, paddingHorizontal: spacing.xs }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

