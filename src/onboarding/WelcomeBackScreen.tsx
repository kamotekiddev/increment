import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useRestorePicker } from "@/backup/RestoreCard";
import { DataRow } from "@/backup/DataRow";
import { Button, Card, Text } from "@/components";
import { fontSize, lineHeight, onboardingGutter, question, spacing, useColors, yourPlan } from "@/theme";

import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { WelcomeBackProRow } from "./WelcomeBackProRow";
import { onboardingStore } from "./useOnboarded";

/**
 * Welcome back (`OnbBack`): where "I already have Increment" lands, outside the tabs. The Restore from a backup file row runs the
 * existing restore flow (picker, then the preview, which marks onboarding done and opens Today after a restore; cancelling either
 * returns here with nothing saved). Done sets the onboarded flag only, so a Pro-only recovery is a complete path. Back is the
 * stack's back, so Android back does the same.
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
          gap: spacing.lg,
        }}
      >
        <View style={{ gap: spacing.snug, paddingHorizontal: spacing.xs }}>
          <OnboardingTitle look="quickStart">Welcome back</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.action }}>
            Bring your data back to this phone, or go straight to Today.
          </Text>
        </View>
        <WelcomeBackProRow />
        <Card style={{ borderRadius: question.cardCorner, paddingVertical: 0 }}>
          <DataRow icon="download-outline" title="Restore from a backup file" subtitle="Your workouts, routines and settings" onPress={pick} />
        </Card>
      </ScrollView>
      <OnboardingFooter gap={spacing.snug} onHeight={footer.onHeight}>
        <Button label="Done" large onPress={() => onboardingStore.getState().finish()} />
        <Button label="Back to Welcome" variant="secondary" large onPress={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))} />
      </OnboardingFooter>
      {sheet}
    </View>
  );
}
