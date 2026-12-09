import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useRestorePicker } from "@/backup/RestoreCard";
import { Button, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, minTouch, onboardingGutter, opacity, question, quickStart, spacing, useColors, welcomeBack, yourPlan } from "@/theme";

import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { WelcomeBackProRow } from "./WelcomeBackProRow";
import { onboardingStore } from "./useOnboarded";

const RETURNS = ["Workouts and history", "Routines", "Settings"] as const;

/**
 * Welcome back (frames `DataRestore` and `DataRestoreNotFound`): where "I already have Increment" lands, outside the tabs. Choose backup
 * file runs the existing restore flow (picker, then the preview, which marks onboarding done and opens Today after a restore; cancelling
 * either returns here with nothing saved). Skip, go to Today sets the onboarded flag only, so a Pro-only recovery is a complete path.
 * Back is the stack's back, so Android back does the same.
 */
export function WelcomeBackScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { pick, sheet } = useRestorePicker();
  const footer = useFooterSpace(yourPlan.footerSpace);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, spacing.xl),
          paddingHorizontal: onboardingGutter,
          paddingBottom: footer.paddingBottom,
        }}
      >
        <View style={{ minHeight: question.headerHeight, justifyContent: "center", marginBottom: welcomeBack.headerGap }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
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
        <View style={{ gap: spacing.snug, paddingHorizontal: quickStart.headingInset }}>
          <OnboardingTitle look="heading">Welcome back</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.action }}>
            Pick your backup file and everything comes back to this phone.
          </Text>
        </View>
        <View
          accessibilityRole="list"
          accessibilityLabel="What comes back"
          style={{ marginTop: welcomeBack.sectionGap, paddingVertical: spacing.xs, paddingHorizontal: spacing.lg, backgroundColor: colors.card, borderRadius: question.cardCorner }}
        >
          {RETURNS.map((label, i) => (
            <View
              key={label}
              accessible
              accessibilityLabel={label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                minHeight: welcomeBack.rowHeight,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.hairline,
              }}
            >
              <Text style={{ fontSize: fontSize.body, lineHeight: lineHeight.label, fontFamily: fontFamily.semibold }}>{label}</Text>
              <Ionicons name="checkmark" size={welcomeBack.check} color={colors.accent} />
            </View>
          ))}
        </View>
        <WelcomeBackProRow />
      </ScrollView>
      <OnboardingFooter gap={quickStart.footerGap} onHeight={footer.onHeight}>
        <Button label="Choose backup file" large stretch onPress={pick} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip, go to Today"
          onPress={() => onboardingStore.getState().finish()}
          style={({ pressed }) => ({ alignSelf: "center", minHeight: minTouch, justifyContent: "center", paddingHorizontal: spacing.lg, opacity: pressed ? opacity.pressed : 1 })}
        >
          <Text tone="soft" style={{ fontSize: fontSize.label, fontFamily: fontFamily.medium }}>
            Skip, go to Today
          </Text>
        </Pressable>
      </OnboardingFooter>
      {sheet}
    </View>
  );
}
