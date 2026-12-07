import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, progressPage, radius, spacing, useColors } from "@/theme";

import type { Unit } from "@/units";

import { ProgressChart } from "./ProgressChart";
import type { Hero } from "./progressQueries";

/** The locked chart card: a fixed faded picture (never drawn from the lifter's data) with a "Charts come with Pro" pill over it. */
function ChartPreview({ onPress }: { onPress: () => void }) {
  const colors = useColors();
  const line = "M8 94 L48 82 L88 82 L128 66 L168 54 L208 54 L248 36 L300 22";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Charts come with Pro"
      onPress={onPress}
      style={({ pressed }) => ({
        height: progressPage.previewHeight,
        borderRadius: radius.panel,
        overflow: "hidden",
        backgroundColor: colors.card,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      {/* Faded stands in for the board's blur, which react-native-svg cannot draw on Android. */}
      <View style={{ flex: 1, opacity: 0.35 }} accessible accessibilityRole="image" accessibilityLabel="Locked chart preview">
        <Svg viewBox="0 0 318 120" preserveAspectRatio="none" width="100%" height="100%">
          <Path d="M0 40H318M0 80H318" stroke={colors.line} />
          <Path d={line} stroke={colors.accent} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
      <View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }}>
        <View
          style={{
            height: progressPage.lockPill,
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.snug,
            paddingHorizontal: 14,
            borderRadius: radius.pill,
            backgroundColor: colors.card,
            shadowColor: colors.ink,
            shadowOpacity: 0.12,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 1 },
            elevation: 2,
          }}
        >
          <Ionicons name="lock-closed-outline" size={14} color={colors.ink} />
          <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small }}>Charts come with Pro</Text>
        </View>
      </View>
    </Pressable>
  );
}

/** The top set of the last workout as a big figure, the change line under it, and the chart (live for Pro, a locked preview when free). */
export function ProgressHero({
  hero,
  onProPress,
  liveChart,
}: {
  hero: Hero;
  onProPress: () => void;
  /** Set for a Pro lifter: draws the live chart in place of the locked preview. `loadType` picks the metrics (weighted by default). */
  liveChart?: { exerciseId: number; unit: Unit; loadType?: "weighted" | "bodyweight" };
}) {
  const colors = useColors();
  const topSet = `${hero.topSet.text}${hero.topSet.unit ? ` ${hero.topSet.unit}` : ""}`;
  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ paddingHorizontal: 2, gap: spacing.xs }}>
        <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
          Top set, last workout
        </Text>
        <Text
          accessibilityLabel={`${topSet}, ${hero.dateLabel}`}
          style={{ fontFamily: fontFamily.bold, fontSize: progressPage.numeral, lineHeight: progressPage.numeralLine, letterSpacing: -1.8 }}
        >
          {hero.topSet.text}
          {hero.topSet.unit ? (
            <Text tone="muted" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.action + 1, letterSpacing: 0 }}>{` ${hero.topSet.unit}`}</Text>
          ) : null}
        </Text>
        <Text style={{ color: hero.newRecord || hero.direction === "up" ? colors.accent : colors.inkMuted, fontFamily: fontFamily.semibold, fontSize: fontSize.label, lineHeight: lineHeight.label }}>
          {hero.newRecord ? `${hero.change} · New record` : hero.change}
        </Text>
      </View>
      {liveChart ? (
        <ProgressChart key={liveChart.exerciseId} exerciseId={liveChart.exerciseId} unit={liveChart.unit} loadType={liveChart.loadType} readKey={hero} />
      ) : (
        <ChartPreview onPress={onProPress} />
      )}
    </View>
  );
}
