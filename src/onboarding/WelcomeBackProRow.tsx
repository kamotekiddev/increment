import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { Text } from "@/components";
import { useIsPro } from "@/pro";
import type { StoreAnswer } from "@/pro/entitlementDecision";
import { proStore } from "@/pro/usePro";
import { welcomeBackPro } from "@/pro/welcomeBackPro";
import { welcomeBackProText } from "@/pro/welcomeBackProText";
import { fontFamily, fontSize, lineHeight, minTouch, opacity, quickStart, spacing, useColors, welcomeBack } from "@/theme";

/**
 * Welcome back's "Increment Pro" section (frames `DataRestore`, `DataRestoreNotFound`): a muted title, then one text row with the
 * status or the Restore purchase link at its right. It runs the same store check as launch and Restore purchase on the Paywall
 * (`proStore.refresh`), so no purchase logic lives here; `welcomeBackPro` maps the answer to the state and `welcomeBackProText`
 * to the words.
 */
export function WelcomeBackProRow() {
  const colors = useColors();
  const isPro = useIsPro();
  const [answer, setAnswer] = useState<StoreAnswer | null>(null);
  const mounted = useRef(true);

  const check = useCallback(async () => {
    const result = await proStore.getState().refresh();
    if (mounted.current) setAnswer(result);
  }, []);

  // The launch-style check on arrival; the row starts as checking, so nothing is set before it answers.
  useEffect(() => {
    mounted.current = true;
    void check();
    return () => {
      mounted.current = false;
    };
  }, [check]);

  /** Restore purchase: the same check again, shown as checking until it answers. */
  function restore() {
    setAnswer(null);
    void check();
  }

  const row = welcomeBackPro({ isPro, answer });
  const { text, right } = welcomeBackProText(row.state);

  return (
    <View style={{ marginTop: welcomeBack.sectionGap }}>
      <Text accessibilityRole="header" tone="muted" style={{ marginHorizontal: quickStart.headingInset, marginBottom: spacing.xs, fontSize: fontSize.small, lineHeight: lineHeight.subtitle, fontFamily: fontFamily.semibold }}>
        Increment Pro
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: minTouch, paddingHorizontal: quickStart.headingInset }}>
        <Text
          accessible
          accessibilityLiveRegion="polite"
          tone={right === "active" ? "soft" : "muted"}
          style={{ flex: 1, fontSize: fontSize.label, lineHeight: lineHeight.label }}
        >
          {text}
        </Text>
        {right === "active" ? (
          <View accessible accessibilityLabel="Active" style={{ flexDirection: "row", alignItems: "center", gap: spacing.snug }}>
            <Ionicons name="checkmark" size={welcomeBack.check} color={colors.accent} />
            <Text tone="accent" style={{ fontSize: fontSize.label, lineHeight: lineHeight.label, fontFamily: fontFamily.semibold }}>
              Active
            </Text>
          </View>
        ) : right === "checking" ? (
          <ActivityIndicator size="small" color={colors.iconFaint} />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Restore purchase"
            onPress={restore}
            style={({ pressed }) => ({ minHeight: minTouch, justifyContent: "center", opacity: pressed ? opacity.pressed : 1 })}
          >
            <Text tone="accent" style={{ fontSize: fontSize.label, fontFamily: fontFamily.semibold }}>
              Restore purchase
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
