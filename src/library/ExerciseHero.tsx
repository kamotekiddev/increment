import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { View } from "react-native";

import { radius, size, spacing, useColors, type Colors } from "@/theme";

/** One side of the loaded bar, inside out: width, height and colour of each plate, then the collar. */
const PLATES: { width: number; height: number; color: keyof Colors }[] = [
  { width: 17, height: 73, color: "accent" },
  { width: 13, height: 53, color: "accentLayer1" },
  { width: 8, height: 34, color: "accentLayer2" },
  { width: 14, height: 6, color: "lineStrong" },
];
const BAR = { width: 120, height: 6 };

/** The white card at the top of Exercise detail: a loaded bar for weighted exercises, a flexed arm for bodyweight (no demo media yet). */
export function ExerciseHero({ equipment }: { equipment: string }) {
  const colors = useColors();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: size.hero, marginTop: 6, borderRadius: radius.panel, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" }}
    >
      {equipment === "bodyweight" ? (
        <MaterialCommunityIcons name="arm-flex-outline" size={88} color={colors.accent} />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          {[...PLATES].reverse().map((plate, i) => (
            <Plate key={`l${i}`} {...plate} />
          ))}
          <View style={{ ...BAR, backgroundColor: colors.iconFaint }} />
          {PLATES.map((plate, i) => (
            <Plate key={`r${i}`} {...plate} />
          ))}
        </View>
      )}
    </View>
  );
}

function Plate({ width, height, color }: (typeof PLATES)[number]) {
  const colors = useColors();
  return <View style={{ width, height, borderRadius: 3, backgroundColor: colors[color] }} />;
}
