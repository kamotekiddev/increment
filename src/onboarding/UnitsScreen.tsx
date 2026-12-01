import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { haptic } from "@/haptics";
import { borderWidth, fontFamily, fontSize, opacity, question, useColors } from "@/theme";
import type { Unit } from "@/units";

import { choiceChangesValue } from "./choiceTick";
import { ChoiceIndicator } from "./ChoiceIndicator";
import { setUnits } from "./questionsDraft";
import { ChoiceGroup, InfoNote, QuestionShell } from "./QuestionParts";
import { questionsStore, useQuestions } from "./useQuestions";

const OPTIONS: { value: Unit; title: string; plate: string }[] = [
  { value: "kg", title: "Kilograms", plate: "Metric" },
  { value: "lb", title: "Pounds", plate: "Imperial" },
];

/** One big square: the unit in large type, its name, a short label and a radio top right. Announced as a radio. */
function UnitSquare({ unit, title, plate, selected, onPress }: { unit: Unit; title: string; plate: string; selected: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={`${title}, ${plate}`}
      onPress={() => {
        onPress();
        if (choiceChangesValue(selected, false)) haptic("choiceChanged");
      }}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: question.unitHeight,
        borderRadius: question.unitCorner,
        padding: question.unitPad,
        gap: question.unitTextGap,
        justifyContent: "flex-end",
        backgroundColor: colors.card,
        borderWidth: borderWidth.outline,
        borderColor: selected ? colors.accent : colors.card,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <ChoiceIndicator
        selected={selected}
        style={{ position: "absolute", top: question.unitRadioInset - borderWidth.outline, right: question.unitRadioInset - borderWidth.outline }}
      />
      <Text
        style={{
          fontSize: question.unitGlyph,
          lineHeight: question.unitGlyphLine,
          letterSpacing: question.unitGlyphTracking,
          fontFamily: fontFamily.semibold,
          color: selected ? colors.accent : colors.ink,
        }}
      >
        {unit}
      </Text>
      <Text variant="label" style={{ fontSize: fontSize.body }}>
        {title}
      </Text>
      <Text tone="muted" style={{ fontSize: fontSize.small }}>
        {plate}
      </Text>
    </Pressable>
  );
}

/** Units (`OnbUnits`), question 5 of 5: Kilograms or Pounds as two big squares, kilograms first. Continue opens Quick start. */
export function UnitsScreen() {
  const { draft, update } = useQuestions();
  return (
    <QuestionShell step="units" onContinue={() => questionsStore.getState().markAnswered()} title="Which weights do you usually use?" lead="Pick the unit you read weights in.">
      <ChoiceGroup label="Weight unit">
        <View style={{ flexDirection: "row", gap: question.unitGap }}>
          {OPTIONS.map((o) => (
            <UnitSquare key={o.value} unit={o.value} title={o.title} plate={o.plate} selected={draft.units === o.value} onPress={() => update((d) => setUnits(d, o.value))} />
          ))}
        </View>
      </ChoiceGroup>
      <InfoNote>Changed your mind? Switch anytime in Settings. Your history converts automatically.</InfoNote>
    </QuestionShell>
  );
}
