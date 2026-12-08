import Ionicons from "@expo/vector-icons/Ionicons";
import { View, type ViewStyle } from "react-native";

import { borderWidth, question, radius, useColors } from "@/theme";

/**
 * The radio (round) or check (rounded square, `multiple`) at the end of a choice: an empty ring, or filled accent with a
 * tick when selected. Decorative; the card around it carries the accessibility role and state. `style` positions it.
 */
export function ChoiceIndicator({ selected, multiple = false, size = question.radio, style }: { selected: boolean; multiple?: boolean; size?: number; style?: ViewStyle }) {
  const colors = useColors();
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: multiple ? question.checkCorner : radius.pill,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: selected ? colors.accent : "transparent",
          borderWidth: selected ? 0 : borderWidth.outline,
          borderColor: colors.line,
        },
        style,
      ]}
    >
      {selected ? <Ionicons name="checkmark" size={question.radioGlyph} color={colors.onAccent} /> : null}
    </View>
  );
}
