import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { Segmented } from "@/settings/Segmented";
import { fontFamily, fontSize, lineHeight, minTouch, onboardingGutter, opacity, question, quickStart, size, spacing, useColors } from "@/theme";
import type { Unit } from "@/units";

import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { answerInstead } from "./questionFlow";
import { setUnits } from "./questionsDraft";
import { generatePlan } from "./planGenerator";
import { canStartTraining, exerciseCountLabel, yourPlanWeek } from "./yourPlanText";
import { quickStartDefaultRows } from "./quickStartText";
import { onboardingStore } from "./useOnboarded";
import { questionsStore, useQuestions } from "./useQuestions";

const UNIT_OPTIONS = [
  { value: "kg", label: "Kilograms", short: "kg" },
  { value: "lb", label: "Pounds", short: "lb" },
] as const;

/**
 * Quick start (`OnbQuick`): the four answers, a kg / lb choice and the ready plan. The answers and the unit are read
 * from the in-memory questions draft (Default tags until the lifter came through Units' Continue); a row opens its
 * question and "Answer the questions instead" opens Goal. Start training is the one write (plan, unit and the
 * onboarded flag), and the root layout's gate then moves to Today.
 */
export function QuickStartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const footer = useFooterSpace(quickStart.footerSpace + quickStart.alternativeHeight);
  const { draft, answered, update } = useQuestions();
  // Finishing resets the draft before the gate unmounts this screen, so once the lifter commits, keep showing what they saw.
  const [frozen, setFrozen] = useState<{ defaults: ReturnType<typeof quickStartDefaultRows>; week: ReturnType<typeof yourPlanWeek>; unit: Unit; answered: boolean } | null>(null);
  const unit = frozen?.unit ?? draft.units;
  const setUnit = (u: Unit) => update((d) => setUnits(d, u));
  const [error, setError] = useState<string | null>(null);
  const defaults = frozen?.defaults ?? quickStartDefaultRows(draft, answered);
  const plan = generatePlan(draft);
  const week = (frozen?.week ?? yourPlanWeek(plan)).filter((d) => d.routine);
  const shownAnswered = frozen?.answered ?? answered;

  const starting = useRef(false);

  // While this screen is mounted it is in the stack: Skip and Units' Continue return to it instead of pushing another.
  useEffect(() => {
    questionsStore.getState().setQuickStartOpen(true);
    return () => {
      questionsStore.getState().setQuickStartOpen(false);
      // Leaving Quick start ends a row edit, so a later Skip in the normal flow resets the draft again.
      questionsStore.getState().setEditingFromRow(false);
    };
  }, []);

  function start() {
    // The gate unmounts this screen a moment after the write, so a second tap must not run it again.
    if (starting.current) return;
    // The generator has no plan for this schedule: refuse rather than finish with nothing.
    if (!canStartTraining(plan)) {
      setError("Couldn't set up your plan. Try again.");
      return;
    }
    starting.current = true;
    try {
      setError(null);
      onboardingStore.getState().finishWithPlan(plan, unit);
      setFrozen({ defaults, week, unit, answered: shownAnswered });
    } catch {
      starting.current = false;
      setError("Couldn't set up your plan. Try again.");
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, spacing.xl) + spacing.xl,
          paddingHorizontal: onboardingGutter,
          paddingBottom: footer.paddingBottom,
          gap: quickStart.sectionGap,
        }}
      >
        <View style={{ gap: spacing.snug, paddingHorizontal: quickStart.headingInset }}>
          <OnboardingTitle look="heading">You’re all set</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.action }}>
            {shownAnswered ? "Here’s what you picked. Tap any of them to change it. The plan below is a starting point you can change later." : "We picked simple defaults. Tap any to change it."}
          </Text>
        </View>

        <View style={{ gap: quickStart.sectionTitleGap }}>
          <Text accessibilityRole="header" tone="muted" style={{ fontSize: fontSize.small, fontFamily: fontFamily.semibold, paddingHorizontal: quickStart.headingInset }}>
            Your settings
          </Text>
          <View style={{ backgroundColor: colors.card, borderRadius: question.cardCorner, paddingHorizontal: spacing.lg }}>
            {defaults.map((row, i) => (
              <Pressable
                key={row.label}
                accessibilityRole="button"
                accessibilityLabel={`${row.label}: ${row.value}${row.isDefault ? ", default" : ""}`}
                accessibilityHint="Opens this question"
                onPress={() => {
                  questionsStore.getState().setEditingFromRow(true);
                  router.push(row.route);
                }}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                  minHeight: quickStart.defaultRow,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: colors.hairline,
                  opacity: pressed ? opacity.pressed : 1,
                })}
              >
                <Text tone="muted" style={{ flex: 1, fontSize: fontSize.label }}>
                  {row.label}
                </Text>
                <Text variant="label" style={{ flexShrink: 1, textAlign: "right", fontSize: fontSize.label }}>
                  {row.value}
                </Text>
                <Ionicons name="chevron-forward" size={size.check} color={colors.iconFaint} />
              </Pressable>
            ))}
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: quickStart.unitRow, borderTopWidth: 1, borderTopColor: colors.hairline }}>
              <Text tone="muted" style={{ flex: 1, fontSize: fontSize.label }}>
                Weights
              </Text>
              <Segmented options={UNIT_OPTIONS} value={unit} onChange={setUnit} size="compact" track="sunk" square tall accessibilityLabel="Weight unit" />
            </View>
          </View>
        </View>

        <View style={{ gap: quickStart.sectionTitleGap }}>
          <Text accessibilityRole="header" tone="muted" style={{ fontSize: fontSize.small, fontFamily: fontFamily.semibold, paddingHorizontal: quickStart.headingInset }}>
            Your week
          </Text>
          <View style={{ backgroundColor: colors.card, borderRadius: question.cardCorner, paddingHorizontal: spacing.lg }}>
            {week.map((d, i) => (
              <View
                key={d.day}
                accessible
                accessibilityLabel={d.routine?.label}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: quickStart.weekGap,
                  minHeight: quickStart.planRow,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: colors.hairline,
                }}
              >
                <Text tone="accent" style={{ width: quickStart.dayWidth, fontSize: fontSize.label, fontFamily: fontFamily.semibold }}>
                  {d.label}
                </Text>
                <Text style={{ flex: 1, fontSize: fontSize.body, fontFamily: fontFamily.semibold }}>{d.routine?.name}</Text>
                <Text tone="muted" style={{ fontSize: fontSize.small }}>
                  {exerciseCountLabel(d.routine?.exerciseCount ?? 0)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <LinearGradient
        pointerEvents="none"
        colors={[colors.bgClear, colors.bg, colors.bg]}
        locations={quickStart.fadeStops}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: quickStart.fadeHeight }}
      />
      <OnboardingFooter gap={quickStart.footerGap} onHeight={footer.onHeight}>
        {error ? (
          <Text tone="danger" accessibilityRole="alert" style={{ textAlign: "center", fontSize: fontSize.small }}>
            {error}
          </Text>
        ) : null}
        <Button label="Start training" large stretch onPress={start} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Answer the questions instead"
          onPress={() => router.push(answerInstead(questionsStore))}
          style={({ pressed }) => ({ alignSelf: "center", minHeight: minTouch, justifyContent: "center", paddingHorizontal: spacing.lg, opacity: pressed ? opacity.pressed : 1 })}
        >
          <Text tone="muted" style={{ fontSize: fontSize.label, fontFamily: fontFamily.medium }}>
            Answer the questions instead
          </Text>
        </Pressable>
      </OnboardingFooter>
    </View>
  );
}
