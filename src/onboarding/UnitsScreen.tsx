import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { haptic } from "@/haptics";
import { borderWidth, fontFamily, fontSize, opacity, question, useColors } from "@/theme";
import type { Unit } from "@/units";

import { choiceChangesValue } from "./choiceTick";
import { ChoiceIndicator } from "./ChoiceIndicator";
import { setUnits } from "./questionsDraft";
import { ChoiceGroup, QuestionShell } from "./QuestionParts";
import { questionsStore, useQuestions } from "./useQuestions";

const OPTIONS: { value: Unit; title: string; plate: string }[] = [
  { value: "kg", title: "Kilograms", plate: "20 kg plates" },
  { value: "lb", title: "Pounds", plate: "45 lb plates" },
];

/** One big card: the unit in large type, its name, the plate size and a radio top right. Announced as a radio. */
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
        minHeight: question.unitHeight,
        borderRadius: question.unitCorner,
        padding: question.unitPad,
        justifyContent: "space-between",
        backgroundColor: colors.card,
        borderWidth: borderWidth.outline,
        borderColor: selected ? colors.accent : colors.card,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <ChoiceIndicator
        selected={selected}
        size={question.unitRadio}
        style={{ position: "absolute", top: question.unitRadioInset - borderWidth.outline, right: question.unitRadioInset - borderWidth.outline }}
      />
      <Text
        style={{
          fontSize: question.unitGlyph,
          lineHeight: question.unitGlyphLine,
          letterSpacing: question.unitGlyphTracking,
          fontFamily: fontFamily.bold,
          color: selected ? colors.accent : colors.ink,
        }}
      >
        {unit}
      </Text>
      <View style={{ gap: question.unitTextGap }}>
        <Text variant="label" style={{ fontSize: fontSize.action }}>
          {title}
        </Text>
        <Text tone="muted" style={{ fontSize: fontSize.small }}>
          {plate}
        </Text>
      </View>
    </Pressable>
  );
}

/** Units (`OnbUnits`), question 5 of 5: Kilograms or Pounds as two big cards, one above the other, kilograms first. Continue opens Quick start. */
export function UnitsScreen() {
  const { draft, update } = useQuestions();
  return (
    <QuestionShell step="units" onContinue={() => questionsStore.getState().markAnswered()} title="Which weights does your gym use?" lead="Look at the plates or the dumbbell rack.">
      <ChoiceGroup label="Weight unit">
        <View style={{ gap: question.unitGap, marginTop: question.unitPadTop }}>
          {OPTIONS.map((o) => (
            <UnitSquare key={o.value} unit={o.value} title={o.title} plate={o.plate} selected={draft.units === o.value} onPress={() => update((d) => setUnits(d, o.value))} />
          ))}
        </View>
      </ChoiceGroup>
      <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: question.unitNoteLine, paddingTop: question.unitNotePadTop, paddingHorizontal: question.daysLabelInset }}>
        Gym changes? Switch anytime in Settings. Sets you logged stay exactly as you typed them.
      </Text>
    </QuestionShell>
  );
}
