import { router } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, minTouch, onboardingGutter, opacity, question, quickStart, spacing, useColors, yourPlan } from "@/theme";

import { dayName } from "@/routines/routineDays";

import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { cancelRoutinesLanding, requestRoutinesLanding } from "./landing";
import { generatePlan } from "./planGenerator";
import { onboardingStore } from "./useOnboarded";
import { useQuestions } from "./useQuestions";
import { BUILD_OWN_LABEL, canStartTraining, START_TRAINING_LABEL, YOUR_PLAN_NOTE, yourPlanChips, yourPlanSummary, yourPlanWeek } from "./yourPlanText";

/**
 * Your plan (`OnbPlan`): the plan the answers built, read from the in-memory draft and the generator. Nothing is written
 * until Start training, which creates the plan, saves the unit and marks onboarding done; the root layout's gate then
 * moves to Today. "I'll build my own routines" does the same with no plan, then opens the Routines tab. There is no Back button on the screen; Android back and the swipe gesture are the stack's back, so Units keeps the draft.
 */
export function YourPlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const footer = useFooterSpace(yourPlan.footerSpace);
  const { draft } = useQuestions();
  const [error, setError] = useState<string | null>(null);
  const plan = generatePlan(draft);
  // Finishing resets the draft before the gate unmounts this screen, so once the lifter commits, keep showing what they saw.
  const [frozen, setFrozen] = useState<{ week: ReturnType<typeof yourPlanWeek>; chips: string[]; summary: string } | null>(null);
  const week = frozen?.week ?? yourPlanWeek(plan);
  const chips = frozen?.chips ?? yourPlanChips(draft);
  const summary = frozen?.summary ?? yourPlanSummary(draft);
  const freeze = () => setFrozen({ week, chips, summary });

  const starting = useRef(false);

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
      onboardingStore.getState().finishWithPlan(plan, draft.units);
      freeze();
    } catch {
      starting.current = false;
      setError("Couldn't set up your plan. Try again.");
    }
  }

  function buildOwn() {
    // Same guard as Start training: the gate unmounts this screen a moment after the write.
    if (starting.current) return;
    starting.current = true;
    // The gate unmounts this screen when the flag flips, so the root layout opens Routines once the tabs are mounted.
    requestRoutinesLanding();
    try {
      setError(null);
      onboardingStore.getState().finishWithPlan([], draft.units);
      freeze();
    } catch {
      cancelRoutinesLanding();
      starting.current = false;
      setError("Couldn't save your choice. Try again.");
    }
  }

  // No Back button in the frame: Android back and the swipe go back, and the VoiceOver escape gesture does too.
  function back() {
    if (starting.current) return;
    if (router.canGoBack()) router.back();
    else router.replace("/units");
  }

  return (
    <View accessible={false} onAccessibilityEscape={back} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, yourPlan.topInset),
          paddingHorizontal: onboardingGutter,
          paddingBottom: footer.paddingBottom,
          gap: quickStart.contentGap,
        }}
      >
        <View style={{ gap: spacing.snug, paddingHorizontal: quickStart.headingInset }}>
          <OnboardingTitle look="heading">Your plan is ready</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.action }}>
            {summary}
          </Text>
          <Text accessibilityLabel={`Based on: ${chips.join(", ")}`} tone="soft" style={{ fontSize: fontSize.small, lineHeight: yourPlan.chipsLine, marginTop: spacing.snug }}>
            {chips.join(" · ")}
          </Text>
        </View>

        <View style={{ backgroundColor: colors.card, borderRadius: question.cardCorner, paddingHorizontal: spacing.lg, marginTop: yourPlan.listMarginTop }}>
          {week.map((d, i) => (
            <View
              key={d.day}
              accessible
              accessibilityLabel={d.routine ? d.routine.label : `${dayName(d.day)}, rest`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: yourPlan.dayGap,
                minHeight: d.routine ? yourPlan.row : yourPlan.restRow,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.hairline,
              }}
            >
              <Text style={{ width: yourPlan.dayWidth, fontSize: fontSize.label, fontFamily: d.routine ? fontFamily.semibold : fontFamily.medium, color: d.routine ? colors.accent : colors.inkMuted }}>
                {d.label}
              </Text>
              {d.routine ? (
                <View style={{ flex: 1, gap: question.cardTextGap, paddingVertical: spacing.sm }}>
                  <Text style={{ fontSize: fontSize.lead, lineHeight: yourPlan.nameLine, fontFamily: fontFamily.semibold }}>{d.routine.name}</Text>
                  <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.detail }}>
                    {d.routine.subtitle}
                  </Text>
                </View>
              ) : (
                <Text tone="muted" style={{ fontSize: fontSize.small }}>
                  Rest
                </Text>
              )}
            </View>
          ))}
        </View>

        <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: yourPlan.noteLine, paddingHorizontal: quickStart.headingInset }}>
          {YOUR_PLAN_NOTE}
        </Text>
      </ScrollView>

      <OnboardingFooter gap={spacing.sm} onHeight={footer.onHeight}>
        {error ? (
          <Text tone="danger" accessibilityRole="alert" style={{ textAlign: "center", fontSize: fontSize.small }}>
            {error}
          </Text>
        ) : null}
        <Button label={START_TRAINING_LABEL} large onPress={start} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={BUILD_OWN_LABEL}
          onPress={buildOwn}
          style={({ pressed }) => ({ alignSelf: "center", minHeight: minTouch, justifyContent: "center", paddingHorizontal: spacing.lg, opacity: pressed ? opacity.pressed : 1 })}
        >
          <Text tone="muted" style={{ fontSize: fontSize.label, fontFamily: fontFamily.medium }}>
            {BUILD_OWN_LABEL}
          </Text>
        </Pressable>
      </OnboardingFooter>
    </View>
  );
}
