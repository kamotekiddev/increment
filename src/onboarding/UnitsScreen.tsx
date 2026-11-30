import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { Text } from "@/components";
import { borderWidth, fontFamily, fontSize, opacity, question, radius, useColors } from "@/theme";
import type { Unit } from "@/units";

import { setUnits } from "./questionsDraft";
import { ChoiceGroup, InfoNote, QuestionShell } from "./QuestionParts";
import { useQuestions } from "./useQuestions";

const OPTIONS: { value: Unit; title: string; plate: string }[] = [
  { value: "kg", title: "Kilograms", plate: "20 kg plates" },
  { value: "lb", title: "Pounds", plate: "45 lb plates" },
];

/** One big square: the unit in large type, its name, a plate size and a radio top right. Announced as a radio. */
function UnitSquare({ unit, title, plate, selected, onPress }: { unit: Unit; title: string; plate: string; selected: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={`${title}, ${plate}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        height: question.unitHeight,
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
      <View
        style={{
          position: "absolute",
          top: question.unitRadioInset - borderWidth.outline,
          right: question.unitRadioInset - borderWidth.outline,
          width: question.radio,
          height: question.radio,
          borderRadius: radius.pill,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: selected ? colors.accent : "transparent",
          borderWidth: selected ? 0 : borderWidth.outline,
          borderColor: colors.line,
        }}
      >
        {selected ? <Ionicons name="checkmark" size={question.radioGlyph} color={colors.onAccent} /> : null}
      </View>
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
    <QuestionShell step="units" title="Which weights does your gym use?" lead="Look at the plates or the dumbbell rack.">
      <ChoiceGroup label="Weight unit">
        <View style={{ flexDirection: "row", gap: question.unitGap }}>
          {OPTIONS.map((o) => (
            <UnitSquare key={o.value} unit={o.value} title={o.title} plate={o.plate} selected={draft.units === o.value} onPress={() => update((d) => setUnits(d, o.value))} />
          ))}
        </View>
      </ChoiceGroup>
      <InfoNote>Gym changes? Switch anytime in Settings. Your history converts automatically.</InfoNote>
    </QuestionShell>
  );
}
