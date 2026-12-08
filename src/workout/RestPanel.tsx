import { useEffect } from "react";
import { Pressable, ScrollView, View, type LayoutChangeEvent } from "react-native";
import Animated, { Easing, useAnimatedProps, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

import { Text } from "@/components";
import { useReduceMotion } from "@/a11y/useReduceMotion";
import { restTimerValue } from "@/workout/a11yLabels";
import type { NextUpCard } from "@/workout/restTimer";
import { fontFamily, fontSize, minTouch, opacity, radius, restPanel, spacing, train, useColors } from "@/theme";

/** How long the ring takes to settle when the rest is adjusted by 15 s. */
const SETTLE_MS = 200;

function AdjustButton({ label, text, onPress, wide }: { label: string; text: string; onPress: () => void; wide?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        ...(wide ? { width: train.restAdjustWidth } : { flex: 1 }),
        height: minTouch,
        borderRadius: wide ? radius.button : radius.pill,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: wide ? colors.card : colors.sunk,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <Text numeric variant="label" style={{ fontSize: wide ? fontSize.body : fontSize.small }}>
        {text}
      </Text>
    </Pressable>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** The ring and its countdown. It drains continuously from `endsAt`; `full` is the big ring of the full-screen rest. */
function RestRing({ text, fraction, endsAt, totalMs, full }: { text: string; fraction: number; endsAt: number; totalMs: number; full: boolean }) {
  const colors = useColors();
  const diameter = full ? train.restRing : restPanel.ring;
  const stroke = full ? train.restStroke : restPanel.stroke;
  const r = (diameter - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const center = diameter / 2;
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
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - progress.value) }));
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel="Rest timer"
      accessibilityValue={{ text: restTimerValue(text) }}
      style={{ width: diameter, height: diameter, alignItems: "center", justifyContent: "center" }}
    >
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: "absolute" }}>
        <Svg width={diameter} height={diameter}>
          <Circle cx={center} cy={center} r={r} stroke={full ? colors.line : colors.sunk} strokeWidth={stroke} fill="none" />
          <AnimatedCircle
            cx={center}
            cy={center}
            r={r}
            stroke={colors.accent}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animatedProps={ringProps}
            fill="none"
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>
      </View>
      {full ? (
        <>
          <Text tone="muted" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: 18 }}>
            Rest
          </Text>
          <Text numeric style={{ fontFamily: fontFamily.bold, fontSize: train.restTime, lineHeight: train.restTimeLine, letterSpacing: -3.2 }}>{text}</Text>
        </>
      ) : (
        <>
          <Text numeric style={{ fontFamily: fontFamily.semibold, fontSize: restPanel.time, lineHeight: restPanel.timeLine, letterSpacing: -0.7 }}>{text}</Text>
          <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: restPanel.label, lineHeight: restPanel.label + 3 }}>
            rest
          </Text>
        </>
      )}
    </View>
  );
}

interface RestProps {
  /** The countdown as m:ss. */
  text: string;
  /** Ring fill when the panel first shows, 1 full to 0 empty. After that the ring runs on its own from `endsAt`. */
  fraction: number;
  /** When the rest ends, on the Date.now() clock. */
  endsAt: number;
  /** The rest's length in ms, for the ring's scale. */
  totalMs: number;
  onAdjust: (deltaSeconds: number) => void;
  onSkip: () => void;
}

/**
 * The small rest panel pinned to the bottom of the live workout: ring with the countdown, the Next
 * up line and -15s, +15s, Skip. It shows while the lifter has the sets open during a rest. The
 * caller shows it only while a rest runs.
 */
export function RestPanel({
  nextUp,
  onLayout,
  docked = false,
  ...rest
}: RestProps & {
  nextUp: string | null;
  /** Reports the panel's height so the list can scroll clear of it. */
  onLayout?: (e: LayoutChangeEvent) => void;
  /** Sits in the layout above a bottom bar instead of floating over the screen's bottom edge. */
  docked?: boolean;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View
      onLayout={onLayout}
      style={{
        ...(docked ? null : { position: "absolute" as const, left: 0, right: 0, bottom: 0 }),
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.lg + 2,
        paddingTop: spacing.xl - spacing.xs,
        paddingHorizontal: spacing.xl - spacing.xs,
        paddingBottom: docked ? spacing.lg : Math.max(insets.bottom, spacing.xl - spacing.xs),
        borderTopLeftRadius: restPanel.corner,
        borderTopRightRadius: restPanel.corner,
        backgroundColor: colors.card,
      }}
    >
      <RestRing text={rest.text} fraction={rest.fraction} endsAt={rest.endsAt} totalMs={rest.totalMs} full={false} />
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
          <AdjustButton label="Subtract 15 seconds" text="−15s" onPress={() => rest.onAdjust(-15)} />
          <AdjustButton label="Add 15 seconds" text="+15s" onPress={() => rest.onAdjust(15)} />
          <AdjustButton label="Skip rest" text="Skip" onPress={rest.onSkip} />
        </View>
      </View>
    </View>
  );
}

/**
 * The rest as its own screen body: the big ring, -15s and +15s, the Up next card and Skip rest.
 * "Show sets" folds it back into the small panel without ending the rest. The screen draws its own
 * header above this.
 */
export function RestScreenBody({ nextUp, onShowSets, ...rest }: RestProps & { nextUp: NextUpCard | null; onShowSets: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingHorizontal: train.side, paddingBottom: Math.max(insets.bottom, spacing.xl + spacing.sm) }}>
      {/* Scrolls on a short screen or with large text, so the Up next card and Skip rest below always stay reachable. */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, alignItems: "center", justifyContent: "center", gap: spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        <RestRing text={rest.text} fraction={rest.fraction} endsAt={rest.endsAt} totalMs={rest.totalMs} full />
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <AdjustButton wide label="Subtract 15 seconds" text="−15s" onPress={() => rest.onAdjust(-15)} />
          <AdjustButton wide label="Add 15 seconds" text="+15s" onPress={() => rest.onAdjust(15)} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show sets"
          onPress={onShowSets}
          style={({ pressed }) => ({ minHeight: minTouch, justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
        >
          <Text tone="accent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.label }}>
            Show sets
          </Text>
        </Pressable>
      </ScrollView>
      {nextUp ? (
        <View
          accessible
          accessibilityLabel={`${nextUp.kicker}, ${nextUp.name}, ${nextUp.value}`}
          style={{ gap: 2, padding: spacing.lg, borderRadius: radius.panel, backgroundColor: colors.card }}
        >
          <Text tone="muted" style={{ fontFamily: fontFamily.medium, fontSize: fontSize.caption }}>
            {nextUp.kicker}
          </Text>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: spacing.md }}>
            <Text numberOfLines={1} style={{ flex: 1, fontFamily: fontFamily.semibold, fontSize: fontSize.action }}>
              {nextUp.name}
            </Text>
            <Text numeric style={{ fontFamily: fontFamily.bold, fontSize: fontSize.action, letterSpacing: -0.4 }}>{nextUp.value}</Text>
          </View>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Skip rest"
        onPress={rest.onSkip}
        style={({ pressed }) => ({
          marginTop: spacing.md,
          minHeight: train.sheetButton,
          borderRadius: radius.button,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.accent,
          opacity: pressed ? opacity.pressed : 1,
        })}
      >
        <Text tone="onAccent" style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.lead }}>
          Skip rest
        </Text>
      </Pressable>
    </View>
  );
}
