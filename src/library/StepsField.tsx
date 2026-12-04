import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef } from "react";
import { Pressable, TextInput, View } from "react-native";

import { TextLink, Card, CardRow, SectionHeader } from "@/routines/RoutineChrome";
import { Text } from "@/components";
import { fontFamily, fontSize, minTouch, spacing, useColors } from "@/theme";

import { addStep, MAX_STEP_LENGTH, MAX_STEPS, removeStep, setStep } from "./exerciseSteps";

export interface StepsFieldProps {
  steps: string[];
  onChange: (steps: string[]) => void;
}

/** "How to (optional)": one card of numbered step rows, each with a remove button, and "+ Add step" that focuses the new row. */
export function StepsField({ steps, onChange }: StepsFieldProps) {
  const colors = useColors();
  const inputs = useRef<({ focus: () => void } | null)[]>([]);
  const focusNext = useRef<number | null>(null);

  // Focus the box added by "+ Add step" once it has rendered.
  useEffect(() => {
    if (focusNext.current !== null) {
      inputs.current[focusNext.current]?.focus();
      focusNext.current = null;
    }
  }, [steps.length]);

  return (
    <View>
      <SectionHeader title="How to (optional)" top={2} />
      {steps.length > 0 ? (
        <Card style={{ paddingRight: 6 }}>
          {steps.map((step, index) => (
            <CardRow key={index} first={index === 0} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 50 }}>
              <Text tone="accent" style={{ width: 16, fontFamily: fontFamily.bold, fontSize: fontSize.label }}>
                {index + 1}
              </Text>
              <TextInput
                ref={(node) => {
                  inputs.current[index] = node;
                }}
                value={step}
                onChangeText={(text) => onChange(setStep(steps, index, text))}
                accessibilityLabel={`Step ${index + 1}`}
                maxLength={MAX_STEP_LENGTH}
                multiline
                placeholderTextColor={colors.inkMuted}
                style={{ flex: 1, minWidth: 0, minHeight: 40, paddingVertical: 8, color: colors.ink, fontFamily: fontFamily.regular, fontSize: fontSize.label }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove step ${index + 1}`}
                onPress={() => onChange(removeStep(steps, index))}
                style={{ width: minTouch, height: minTouch, alignItems: "center", justifyContent: "center" }}
              >
                <Ionicons name="close" size={16} color={colors.iconFaint} />
              </Pressable>
            </CardRow>
          ))}
        </Card>
      ) : null}
      {steps.length < MAX_STEPS ? (
        <View style={{ alignSelf: "flex-start", marginTop: spacing.xs, paddingHorizontal: 2 }}>
          <TextLink
            label="+ Add step"
            accessibilityLabel="Add step"
            size={fontSize.label}
            onPress={() => {
              const next = addStep(steps);
              if (next.index === null) return;
              focusNext.current = next.index;
              onChange(next.steps);
            }}
          />
        </View>
      ) : null}
    </View>
  );
}
