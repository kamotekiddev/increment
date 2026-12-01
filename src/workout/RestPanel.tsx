import { useEffect } from "react";
import { Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, { Easing, useAnimatedProps, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

import { Text } from "@/components";
import { useReduceMotion } from "@/a11y/useReduceMotion";
import { restTimerValue } from "@/workout/a11yLabels";
import { fontFamily, fontSize, minTouch, opacity, radius, restPanel, spacing, useColors } from "@/theme";

const R = (restPanel.ring - restPanel.stroke) / 2;
const CIRCUMFERENCE = 2 * Math.PI * R;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
/** How long the ring takes to settle when the rest is adjusted by 15 s. */
const SETTLE_MS = 200;

function AdjustButton({ label, text, onPress }: { label: string; text: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        height: minTouch,
        borderRadius: radius.pill,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.sunk,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Text variant="label" style={{ fontSize: fontSize.small }}>
        {text}
      </Text>
    </Pressable>
  );
}

/** The rest panel: ring with the countdown, the Next up line and -15s, +15s, Skip. The caller shows it only while a rest runs. */
export function RestPanel({
  text,
  fraction,
  endsAt,
  totalMs,
  nextUp,
  onAdjust,
  onSkip,
  onLayout,
}: {
  /** The countdown as m:ss. */
  text: string;
  /** Ring fill when the panel first shows, 1 full to 0 empty. After that the ring runs on its own from `endsAt`. */
  fraction: number;
  /** When the rest ends, on the Date.now() clock. */
  endsAt: number;
  /** The rest's length in ms, for the ring's scale. */
  totalMs: number;
  nextUp: string | null;
  onAdjust: (deltaSeconds: number) => void;
  onSkip: () => void;
  /** Reports the panel's height so the list can scroll clear of it. */
  onLayout: (e: LayoutChangeEvent) => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const center = restPanel.ring / 2;
  // The ring drains continuously instead of stepping once a second. A change of the end time (+15s, -15s, a new rest)
  // eases to the new fill first, then runs linearly to empty exactly when the rest ends.
  const progress = useSharedValue(fraction);
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    const remaining = Math.max(0, endsAt - Date.now());
    const target = totalMs > 0 ? Math.min(1, remaining / totalMs) : 0;
    if (reduceMotion) return; // the effect below steps the ring instead
    progress.value = withSequence(
      withTiming(target, { duration: SETTLE_MS, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: Math.max(0, remaining - SETTLE_MS), easing: Easing.linear }),
    );
  }, [endsAt, totalMs, progress, reduceMotion]);
  // Reduce motion: no settle and no drain. The ring steps to the true fill when the m:ss changes; the m:ss carries the time.
  useEffect(() => {
    if (!reduceMotion) return;
    const remaining = Math.max(0, endsAt - Date.now());
    progress.set(totalMs > 0 ? Math.min(1, remaining / totalMs) : 0);
  }, [text, endsAt, totalMs, progress, reduceMotion]);
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: CIRCUMFERENCE * (1 - progress.value) }));
  return (
    <View
      onLayout={onLayout}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.lg + 2,
        paddingTop: spacing.xl - spacing.xs,
        paddingHorizontal: spacing.xl - spacing.xs,
        paddingBottom: Math.max(insets.bottom, spacing.xl - spacing.xs),
        borderTopLeftRadius: restPanel.corner,
        borderTopRightRadius: restPanel.corner,
        backgroundColor: colors.card,
      }}
    >
      <View
        accessible
        accessibilityRole="timer"
        accessibilityLabel="Rest timer"
        accessibilityValue={{ text: restTimerValue(text) }}
        style={{ width: restPanel.ring, height: restPanel.ring, alignItems: "center", justifyContent: "center" }}
      >
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: "absolute" }}>
          <Svg width={restPanel.ring} height={restPanel.ring}>
            <Circle cx={center} cy={center} r={R} stroke={colors.sunk} strokeWidth={restPanel.stroke} fill="none" />
            <AnimatedCircle
              cx={center}
              cy={center}
              r={R}
              stroke={colors.accent}
              strokeWidth={restPanel.stroke}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              animatedProps={ringProps}
              fill="none"
              transform={`rotate(-90 ${center} ${center})`}
            />
          </Svg>
        </View>
        <Text
          style={{ fontFamily: fontFamily.semibold, fontSize: restPanel.time, lineHeight: restPanel.timeLine, letterSpacing: -0.7 }}
        >
          {text}
        </Text>
        <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: restPanel.label, lineHeight: restPanel.label + 3 }}>
          rest
        </Text>
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: spacing.sm + 2 }}>
        {nextUp ? (
          <View accessible accessibilityLabel={`Next up, ${nextUp}`}>
            <Text variant="caption" tone="muted" style={{ fontFamily: fontFamily.medium }}>
              Next up
            </Text>
            <Text variant="label" numberOfLines={1} style={{ fontSize: fontSize.body, lineHeight: 20 }}>
              {nextUp}
            </Text>
          </View>
        ) : null}
        <View style={{ flexDirection: "row", gap: spacing.xs + 2 }}>
          <AdjustButton label="Subtract 15 seconds" text="−15s" onPress={() => onAdjust(-15)} />
          <AdjustButton label="Add 15 seconds" text="+15s" onPress={() => onAdjust(15)} />
          <AdjustButton label="Skip rest" text="Skip" onPress={onSkip} />
        </View>
      </View>
    </View>
  );
}
