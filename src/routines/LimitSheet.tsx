import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { View } from "react-native";

import { BottomSheet, Button, Text } from "@/components";
import { PAYWALL_PATH } from "@/pro/proRoutes";
import { fontFamily, fontSize, radius, size, spacing, useColors } from "@/theme";

import { LIMIT_SHEET_BENEFITS, LIMIT_SHEET_BODY, limitSheetTitle } from "./limitSheetText";

/** How long the sheet gets to slide away before the Paywall opens, so the two never overlap. */
const SHEET_CLOSE_MS = 350;

export interface LimitSheetProps {
  visible: boolean;
  onDismiss: () => void;
  /** Where the lifter lands after buying. Omit when the sheet is already on that screen. */
  backTo?: "/(tabs)/routines";
}

/**
 * The free routine limit pop-up. It pitches Pro: See Pro closes it and opens the Paywall, Not now just closes it.
 * Nothing is remembered: after buying, the lifter is back on `backTo` (or where they were) and taps + again.
 */
export function LimitSheet({ visible, onDismiss, backTo }: LimitSheetProps) {
  const colors = useColors();

  // The sheet reports only a user dismissal, not the end of its own slide-away, so the Paywall waits
  // a fixed time. One timer at a time (a double tap opens one Paywall), cleared if the screen goes first.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function seePro() {
    if (timer.current) return;
    onDismiss();
    timer.current = setTimeout(() => {
      timer.current = null;
      if (backTo) router.dismissTo(backTo);
      router.push(PAYWALL_PATH);
    }, SHEET_CLOSE_MS);
  }

  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      <View style={{ gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ fontFamily: fontFamily.bold, fontSize: fontSize.titleLg, lineHeight: 28, letterSpacing: -0.4 }}>
          {limitSheetTitle()}
        </Text>
        <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: 22 }}>
          {LIMIT_SHEET_BODY}
        </Text>
      </View>
      <View accessibilityLabel="With Pro" style={{ paddingHorizontal: spacing.lg, borderRadius: radius.panel, backgroundColor: colors.card }}>
        {LIMIT_SHEET_BENEFITS.map((benefit, i) => (
          <View
            key={benefit}
            style={{ minHeight: 50, flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.line }}
          >
            <Ionicons name="checkmark" size={size.icon - 2} color={colors.accent} />
            <Text style={{ flex: 1, fontSize: fontSize.body, lineHeight: 22 }}>{benefit}</Text>
          </View>
        ))}
      </View>
      <View style={{ gap: spacing.xs }}>
        <Button label="See Pro" large onPress={seePro} />
        <Button label="Not now" variant="secondary" large onPress={onDismiss} />
      </View>
    </BottomSheet>
  );
}
