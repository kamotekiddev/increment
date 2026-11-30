import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, RoundButton, Text } from "@/components";
import { borderWidth, fontFamily, fontSize, minTouch, onboardingGutter, opacity, question, radius, spacing, useColors } from "@/theme";

import { QUESTION_COUNT, backRoute, continueFrom, skipQuestions, stepLabel, stepNumber, type Question } from "./questionFlow";
import { OnboardingFooter, OnboardingTitle } from "./OnboardingParts";
import { questionsStore } from "./useQuestions";

/**
 * The shell every question screen shares (Goal, Experience; Schedule, Equipment and Units reuse it): Back, a 5-segment
 * progress bar, Skip, the heading, the question's content and a pinned Continue over a fade. Back is the stack's back,
 * so Android back does the same and answers stay in the draft. Skip clears the draft and opens Quick start.
 */
export function QuestionShell({ step, title, lead, children }: { step: Question; title: string; lead: string; children?: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const label = stepLabel(step);
  const filled = stepNumber(step);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, spacing.xl),
          paddingHorizontal: onboardingGutter,
          paddingBottom: question.footerSpace + insets.bottom,
          gap: question.sectionGap,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: question.headerGap, height: question.headerHeight }}>
          <RoundButton icon="chevron-back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace(backRoute(step)))} />
          <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={{ flex: 1, flexDirection: "row", gap: question.segmentGap }}>
            {Array.from({ length: QUESTION_COUNT }, (_, i) => (
              <View
                key={i}
                style={{ flex: 1, height: question.segmentHeight, borderRadius: question.segmentCorner, backgroundColor: i < filled ? colors.accent : colors.line }}
              />
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip"
            hitSlop={{ top: spacing.sm, bottom: spacing.sm, left: spacing.sm, right: spacing.sm }}
            onPress={() => router.push(skipQuestions(questionsStore))}
            style={({ pressed }) => ({
              minHeight: minTouch,
              justifyContent: "center",
              paddingHorizontal: question.skipPadH,
              opacity: pressed ? opacity.pressed : 1,
            })}
          >
            <Text tone="muted" style={{ fontSize: fontSize.label, fontFamily: fontFamily.medium }}>
              Skip
            </Text>
          </Pressable>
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
        colors={[`${colors.bg}00`, colors.bg, colors.bg]}
        locations={[0, 0.5, 1]}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: question.fadeHeight }}
      />
      <OnboardingFooter gap={spacing.sm}>
        <Button label="Continue" large onPress={() => router.push(continueFrom(step, questionsStore))} />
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
}: {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  multiple?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole={multiple ? "checkbox" : "radio"}
      accessibilityState={multiple ? { checked: selected } : { selected, checked: selected }}
      accessibilityLabel={`${title}, ${description}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: question.cardGap,
        minHeight: question.cardMinHeight,
        paddingVertical: question.cardPadV,
        paddingLeft: question.cardPadLeft,
        paddingRight: question.cardPadRight,
        borderRadius: radius.lg,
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
          borderRadius: radius.tileLg,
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
      <View
        style={{
          width: question.radio,
          height: question.radio,
          borderRadius: multiple ? question.checkCorner : radius.pill,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: selected ? colors.accent : "transparent",
          borderWidth: selected ? 0 : borderWidth.outline,
          borderColor: colors.line,
        }}
      >
        {selected ? <Ionicons name="checkmark" size={question.radioGlyph} color={colors.onAccent} /> : null}
      </View>
    </Pressable>
  );
}

/** The choices of one question. Single-choice by default; `multiple` groups checkboxes. */
export function ChoiceGroup({ label, children, multiple = false }: { label: string; children: ReactNode; multiple?: boolean }) {
  return (
    <View accessibilityRole={multiple ? "none" : "radiogroup"}accessibilityLabel={label} style={{ gap: question.choiceGap }}>
      {children}
    </View>
  );
}

/** The tinted info note under the choices. */
export function InfoNote({ children }: { children: string }) {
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
      <Text tone="soft" style={{ flex: 1, fontSize: fontSize.meta, lineHeight: question.noteLine }}>
        {children}
      </Text>
    </View>
  );
}
