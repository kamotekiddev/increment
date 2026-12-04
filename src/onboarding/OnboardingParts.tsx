import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import { fontFamily, onboardingGutter, quickStart, spacing, welcomeHero } from "@/theme";

import { footerPadding } from "./footerSpace";

/** The big heading text styles of the onboarding screens. */
const TITLE_LOOKS = {
  welcome: { fontSize: welcomeHero.title, lineHeight: welcomeHero.titleLine, letterSpacing: welcomeHero.titleTracking },
  quickStart: { fontSize: quickStart.title, lineHeight: quickStart.titleLine, letterSpacing: quickStart.titleTracking },
  heading: { fontSize: quickStart.heading, lineHeight: quickStart.headingLine, letterSpacing: quickStart.headingTracking },
} as const;

/** The heading of an onboarding screen. */
export function OnboardingTitle({ look, children }: { look: keyof typeof TITLE_LOOKS; children: string }) {
  return (
    <Text accessibilityRole="header" style={{ ...TITLE_LOOKS[look], fontFamily: fontFamily.bold }}>
      {children}
    </Text>
  );
}

/** The buttons pinned to the bottom of an onboarding screen, clear of the home indicator. */
export function OnboardingFooter({ gap, onHeight, children }: { gap: number; onHeight?: (height: number) => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      onLayout={onHeight ? (e) => onHeight(e.nativeEvent.layout.height) : undefined}
      style={{ position: "absolute", left: onboardingGutter, right: onboardingGutter, bottom: Math.max(insets.bottom, spacing.xl), gap }}
    >
      {children}
    </View>
  );
}

/**
 * The scroll view's bottom padding that keeps its last row clear of a pinned `OnboardingFooter` at any text size. Pass the
 * screen's designed space; give `onHeight` to the footer, which grows upward with large text or an error line.
 */
export function useFooterSpace(designed: number) {
  const insets = useSafeAreaInsets();
  const [measured, setMeasured] = useState(0);
  const offset = Math.max(insets.bottom, spacing.xl);
  return { onHeight: setMeasured, paddingBottom: footerPadding(designed, insets.bottom, offset, measured, spacing.lg) };
}
