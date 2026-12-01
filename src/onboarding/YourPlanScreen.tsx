import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, RoundButton, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, minTouch, onboardingGutter, opacity, question, quickStart, radius, spacing, useColors, yourPlan } from "@/theme";

import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { cancelRoutinesLanding, requestRoutinesLanding } from "./landing";
import { generatePlan } from "./planGenerator";
import { InfoNote } from "./QuestionParts";
import { onboardingStore } from "./useOnboarded";
import { useQuestions } from "./useQuestions";
import { BUILD_OWN_LABEL, canStartTraining, START_TRAINING_LABEL, YOUR_PLAN_NOTE, yourPlanChips, yourPlanRows, yourPlanSummary } from "./yourPlanText";

/**
 * Your plan (`OnbPlan`): the plan the answers built, read from the in-memory draft and the generator. Nothing is written
 * until Start training, which creates the plan, saves the unit and marks onboarding done; the root layout's gate then
 * moves to Today. "I'll build my own routines" does the same with no plan, then opens the Routines tab. Back is the stack's back (Android back too), so Units keeps the draft.
 */
export function YourPlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const footer = useFooterSpace(yourPlan.footerSpace);
  const { draft } = useQuestions();
  const [error, setError] = useState<string | null>(null);
  const plan = generatePlan(draft);
  // Finishing resets the draft before the gate unmounts this screen, so once the lifter commits, keep showing what they saw.
  const [frozen, setFrozen] = useState<{ rows: ReturnType<typeof yourPlanRows>; chips: string[]; summary: string } | null>(null);
  const rows = frozen?.rows ?? yourPlanRows(plan);
  const chips = frozen?.chips ?? yourPlanChips(draft);
  const summary = frozen?.summary ?? yourPlanSummary(draft);
  const freeze = () => setFrozen({ rows, chips, summary });

  const starting = useRef(false);
  const leaving = useRef(false);

  function start() {
    // The gate unmounts this screen a moment after the write, so a second tap must not run it again.
    if (starting.current || leaving.current) return;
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
    // Same guard as Start training: the gate unmounts this screen a moment after the write, and a Back already under way wins.
    if (starting.current || leaving.current) return;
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

  function back() {
    if (leaving.current || starting.current) return;
    leaving.current = true;
    if (router.canGoBack()) router.back();
    else router.replace("/units");
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, spacing.xl),
          paddingHorizontal: onboardingGutter,
          paddingBottom: footer.paddingBottom,
          gap: quickStart.contentGap,
        }}
      >
        <View style={{ minHeight: question.headerHeight, alignItems: "flex-start", justifyContent: "center" }}>
          <RoundButton icon="chevron-back" label="Back" onPress={back} />
        </View>
        <View style={{ gap: spacing.snug, paddingHorizontal: quickStart.headingInset }}>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              width: yourPlan.badge,
              height: yourPlan.badge,
              borderRadius: radius.pill,
              backgroundColor: colors.accent,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: spacing.snug,
            }}
          >
            <Ionicons name="checkmark" size={yourPlan.badgeGlyph} color={colors.onAccent} />
          </View>
          <OnboardingTitle look="quickStart">Your plan is ready</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.action }}>
            {summary}
          </Text>
        </View>

        <View accessible accessibilityLabel={`Based on: ${chips.join(", ")}`} style={{ flexDirection: "row", flexWrap: "wrap", gap: yourPlan.chipGap }}>
          {chips.map((chip) => (
            <View key={chip} style={{ backgroundColor: colors.card, borderRadius: radius.pill, paddingVertical: yourPlan.chipPadV, paddingHorizontal: yourPlan.chipPadH }}>
              <Text tone="soft" style={{ fontSize: yourPlan.chipText, fontFamily: fontFamily.medium }}>
                {chip}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ backgroundColor: colors.card, borderRadius: radius.card, paddingVertical: quickStart.planPadV, paddingHorizontal: spacing.lg }}>
          {rows.map((row, i) => (
            <View
              key={row.name}
              accessible
              accessibilityLabel={row.label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                minHeight: yourPlan.row,
                paddingVertical: spacing.sm,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.line,
              }}
            >
              <View style={{ minWidth: quickStart.badgeWidth, height: quickStart.badgeHeight, paddingHorizontal: spacing.sm, borderRadius: quickStart.badgeCorner, backgroundColor: colors.accentTint, alignItems: "center", justifyContent: "center" }}>
                <Text tone="accent" style={{ fontSize: quickStart.badgeText, fontFamily: fontFamily.bold }}>
                  {row.days}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="label" style={{ fontSize: fontSize.body, lineHeight: lineHeight.label }}>
                  {row.name}
                </Text>
                <Text tone="muted" style={{ fontSize: quickStart.subtitleText, lineHeight: lineHeight.detail }}>
                  {row.subtitle}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <InfoNote>{YOUR_PLAN_NOTE}</InfoNote>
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
