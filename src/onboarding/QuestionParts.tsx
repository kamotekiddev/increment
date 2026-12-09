import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useRef, type ComponentProps, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { haptic } from "@/haptics";
import { borderWidth, fontFamily, fontSize, minTouch, onboardingGutter, opacity, question, spacing, useColors } from "@/theme";

import { choiceChangesValue } from "./choiceTick";
import { ChoiceIndicator } from "./ChoiceIndicator";
import { QUESTION_COUNT, backRoute, continueNav, quickStartNav, skipQuestions, stepLabel, stepNumber, type Question } from "./questionFlow";
import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { questionsStore } from "./useQuestions";

/** Opens Quick start for Skip. One already in the stack (a question opened from its row) is returned to, never stacked twice. */
function goToQuickStart(route: "/quick-start") {
  router[quickStartNav(questionsStore)](route);
}

/**
 * The shell every question screen shares (Goal, Experience; Schedule, Equipment and Units reuse it): Back, a 5-segment
 * progress bar, Skip, the heading, the question's content and a pinned Continue over a fade. Back is the stack's back,
 * so Android back does the same and answers stay in the draft. Skip clears the draft and opens Quick start.
 */
export function QuestionShell({
  step,
  title,
  lead,
  onContinue,
  children,
}: {
  step: Question;
  title: string;
  lead: string;
  /** Runs before Continue navigates (Units marks the draft answered). */
  onContinue?: () => void;
  children?: ReactNode;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const footer = useFooterSpace(question.footerSpace);
  const label = stepLabel(step);
  const filled = stepNumber(step);
  // One navigation per visit: a second tap on Back, Skip or Continue before the screen has left would push or pop twice.
  const navigating = useRef(false);
  useFocusEffect(
    useCallback(() => {
      navigating.current = false;
    }, []),
  );
  const once = (go: () => void) => () => {
    if (navigating.current) return;
    navigating.current = true;
    go();
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, spacing.xl),
          paddingHorizontal: onboardingGutter,
          paddingBottom: footer.paddingBottom,
          gap: question.sectionGap,
        }}
      >
        <View style={{ gap: question.headerGap, marginBottom: question.headerMarginBottom }}>
          <View style={{ flexDirection: "row", alignItems: "center", minHeight: question.headerHeight }}>
            <View style={{ flex: 1, alignItems: "flex-start" }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={once(() => (router.canGoBack() ? router.back() : router.replace(backRoute(step))))}
                style={({ pressed }) => ({
                  width: minTouch,
                  height: minTouch,
                  marginLeft: -question.backInset,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? opacity.pressed : 1,
                })}
              >
                <Ionicons name="chevron-back" size={question.backGlyph} color={colors.ink} />
              </Pressable>
            </View>
            <Text tone="muted" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ fontSize: fontSize.small, fontFamily: fontFamily.medium }}>
              {label}
            </Text>
            <View style={{ flex: 1, alignItems: "flex-end" }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Skip"
                accessibilityHint="Skips the questions and opens Quick start with the default plan"
                hitSlop={{ top: spacing.sm, bottom: spacing.sm, left: spacing.sm, right: spacing.sm }}
                onPress={once(() => goToQuickStart(skipQuestions(questionsStore)))}
                style={({ pressed }) => ({
                  minHeight: minTouch,
                  minWidth: minTouch,
                  justifyContent: "center",
                  alignItems: "flex-end",
                  opacity: pressed ? opacity.pressed : 1,
                })}
              >
                <Text tone="accent" style={{ fontSize: fontSize.body, fontFamily: fontFamily.semibold }}>
                  Skip
                </Text>
              </Pressable>
            </View>
          </View>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={label}
            style={{ height: question.segmentHeight, borderRadius: question.segmentCorner, backgroundColor: colors.track }}
          >
            <View style={{ width: `${(filled / QUESTION_COUNT) * 100}%`, height: question.segmentHeight, borderRadius: question.segmentCorner, backgroundColor: colors.accent }} />
          </View>
        </View>
        <View style={{ gap: spacing.snug, paddingTop: question.headingPadTop, paddingBottom: question.headingPadBottom, paddingHorizontal: question.headingInset }}>
          <OnboardingTitle look="quickStart">{title}</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: question.leadLine }}>
            {lead}
          </Text>
        </View>
        {children}
      </ScrollView>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.bgClear, colors.bg, colors.bg]}
        locations={question.fadeStops}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: question.fadeHeight }}
      />
      <OnboardingFooter gap={spacing.sm} onHeight={footer.onHeight}>
        <Button
          label="Continue"
          large
          stretch
          onPress={once(() => {
            onContinue?.();
            const { route, method } = continueNav(step, questionsStore);
            router[method](route);
          })}
        />
      </OnboardingFooter>
    </View>
  );
}

/**
 * One full-width choice card: icon tile, title, description and a radio on the right. The selected card gets an accent
 * outline, a tinted tile and a filled check; a screen reader hears it as a selected radio. With `multiple` (Equipment) the
 * control is a rounded square and a screen reader hears a checkbox that is checked or not.
 */
export function ChoiceCard({
  icon,
  title,
  description,
  selected,
  onPress,
  multiple = false,
  silent = false,
}: {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  multiple?: boolean;
  /** No tick of its own: the caller ticks when its value really changes. */
  silent?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole={multiple ? "checkbox" : "radio"}
      accessibilityState={multiple ? { checked: selected } : { selected, checked: selected }}
      accessibilityLabel={`${title}, ${description}`}
      onPress={() => {
        onPress();
        if (!silent && choiceChangesValue(selected, multiple)) haptic("choiceChanged");
      }}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: question.cardGap,
        minHeight: question.cardMinHeight,
        paddingVertical: question.cardPadV,
        paddingLeft: question.cardPadLeft,
        paddingRight: question.cardPadRight,
        borderRadius: question.cardCorner,
        backgroundColor: colors.card,
        borderWidth: borderWidth.outline,
        borderColor: selected ? colors.accent : colors.card,
        opacity: pressed ? opacity.pressed : 1,
      })}
    >
      <View
        style={{
          width: question.tile,
          height: question.tile,
          borderRadius: question.tileCorner,
          backgroundColor: selected ? colors.accentTint : colors.sunk,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={icon} size={question.tileGlyph} color={selected ? colors.accent : colors.ink} />
      </View>
      <View style={{ flex: 1, gap: question.cardTextGap }}>
        <Text variant="label" style={{ fontSize: fontSize.lead, lineHeight: question.cardTitleLine }}>
          {title}
        </Text>
        <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: question.cardDescLine }}>
          {description}
        </Text>
      </View>
      <ChoiceIndicator selected={selected} multiple={multiple} />
    </Pressable>
  );
}

/** The choices of one question. Single-choice by default; `multiple` groups checkboxes. */
export function ChoiceGroup({ label, children, multiple = false }: { label: string; children: ReactNode; multiple?: boolean }) {
  return (
    <View accessibilityRole={multiple ? "none" : "radiogroup"} accessibilityLabel={label} style={{ gap: question.choiceGap }}>
      {children}
    </View>
  );
}

/** The tinted info note under the choices. */
export function InfoNote({ children, live }: { children: string; live?: boolean }) {
  const colors = useColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: question.noteGap,
        backgroundColor: colors.accentTint,
        borderRadius: question.noteCorner,
        paddingVertical: question.notePadV,
        paddingHorizontal: question.notePadH,
      }}
    >
      <Ionicons name="information-circle-outline" size={question.noteGlyph} color={colors.accent} />
      <Text tone="soft" accessibilityLiveRegion={live ? "polite" : undefined} style={{ flex: 1, fontSize: fontSize.small, lineHeight: question.noteLine }}>
        {children}
      </Text>
    </View>
  );
}
