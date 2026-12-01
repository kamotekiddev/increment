import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { Segmented } from "@/settings/Segmented";
import { fontFamily, fontSize, lineHeight, minTouch, onboardingGutter, opacity, quickStart, radius, size, spacing, useColors } from "@/theme";
import type { Unit } from "@/units";

import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { answerInstead } from "./questionFlow";
import { setUnits } from "./questionsDraft";
import { generatePlan } from "./planGenerator";
import { canStartTraining } from "./yourPlanText";
import { quickStartDefaultRows, quickStartPlanRows } from "./quickStartText";
import { onboardingStore } from "./useOnboarded";
import { questionsStore, useQuestions } from "./useQuestions";

const UNIT_OPTIONS = [
  { value: "kg", label: "Kilograms" },
  { value: "lb", label: "Pounds" },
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
  const [frozen, setFrozen] = useState<{ defaults: ReturnType<typeof quickStartDefaultRows>; planRows: ReturnType<typeof quickStartPlanRows>; unit: Unit; answered: boolean } | null>(null);
  const unit = frozen?.unit ?? draft.units;
  const setUnit = (u: Unit) => update((d) => setUnits(d, u));
  const [error, setError] = useState<string | null>(null);
  const defaults = frozen?.defaults ?? quickStartDefaultRows(draft, answered);
  const plan = generatePlan(draft);
  const planRows = frozen?.planRows ?? quickStartPlanRows(plan);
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
      setFrozen({ defaults, planRows, unit, answered: shownAnswered });
    } catch {
      starting.current = false;
      setError("Couldn't set up your plan. Try again.");
    }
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
        <View style={{ gap: spacing.snug, paddingHorizontal: quickStart.headingInset }}>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              width: quickStart.heroTile,
              height: quickStart.heroTile,
              borderRadius: radius.md,
              backgroundColor: colors.accentTint,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: spacing.snug,
            }}
          >
            <Ionicons name="sparkles" size={quickStart.heroGlyph} color={colors.accent} />
          </View>
          <OnboardingTitle look="quickStart">You’re all set</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.action }}>
            {shownAnswered ? "Here’s what you picked. Tap any of them to change it. The plan below is a starting point you can change later." : "We filled in simple defaults. Tap any of them to change it."}
          </Text>
        </View>

        <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, paddingLeft: spacing.lg, paddingRight: quickStart.defaultPadRight }}>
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
                gap: quickStart.defaultGap,
                minHeight: quickStart.defaultRow,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.line,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <Text tone="muted" style={{ width: quickStart.labelWidth, fontSize: fontSize.small }}>
                {row.label}
              </Text>
              <Text variant="label" style={{ flex: 1, fontSize: quickStart.valueText }}>
                {row.value}
              </Text>
              {row.isDefault ? (
                <View style={{ borderWidth: 1, borderStyle: "dashed", borderColor: colors.iconFaint, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: quickStart.tagPadV }}>
                  <Text tone="muted" style={{ fontSize: quickStart.tag, fontFamily: fontFamily.medium }}>
                    Default
                  </Text>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={size.check} color={colors.iconFaint} />
            </Pressable>
          ))}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text tone="muted" style={{ fontSize: fontSize.small, fontFamily: fontFamily.medium, paddingHorizontal: spacing.xs }}>
            Which weights do you usually use?
          </Text>
          <Segmented options={UNIT_OPTIONS} value={unit} onChange={setUnit} size="wide" track="sunk" accessibilityLabel="Weight unit" />
        </View>

        <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, paddingVertical: quickStart.planPadV, paddingHorizontal: spacing.lg }}>
          {planRows.map((row, i) => (
            <View
              key={row.name}
              accessible
              accessibilityLabel={row.label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                minHeight: quickStart.planRow,
                paddingVertical: spacing.sm,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.line,
              }}
            >
              <View style={{ minWidth: quickStart.badgeWidth, height: quickStart.badgeHeight, paddingHorizontal: spacing.xs, borderRadius: quickStart.badgeCorner, backgroundColor: colors.accentTint, alignItems: "center", justifyContent: "center" }}>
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
      </ScrollView>

      <OnboardingFooter gap={spacing.sm} onHeight={footer.onHeight}>
        {error ? (
          <Text tone="danger" accessibilityRole="alert" style={{ textAlign: "center", fontSize: fontSize.small }}>
            {error}
          </Text>
        ) : null}
        <Button label="Start training" large onPress={start} />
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
