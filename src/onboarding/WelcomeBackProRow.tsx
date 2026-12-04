import Ionicons from "@expo/vector-icons/Ionicons";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { Button, Card, Text } from "@/components";
import { useIsPro } from "@/pro";
import type { StoreAnswer } from "@/pro/entitlementDecision";
import { proStore } from "@/pro/usePro";
import { welcomeBackPro, type WelcomeBackProState } from "@/pro/welcomeBackPro";
import { fontFamily, fontSize, lineHeight, question, radius, size, spacing, useColors } from "@/theme";

/** First-draft copy for the owner to approve. */
const COPY: Record<WelcomeBackProState, { title: string; subtitle: string }> = {
  checking: { title: "Checking for Increment Pro", subtitle: "This only takes a moment." },
  found: { title: "Increment Pro found", subtitle: "Pro is unlocked on this phone." },
  pending: { title: "Your purchase is still processing", subtitle: "Pro unlocks when the store confirms it. Try Restore purchase again in a moment." },
  "not-found": { title: "No Increment Pro found", subtitle: "Signed in with another account? Try Restore purchase." },
  "could-not-check": { title: "Couldn't check for Pro", subtitle: "Check your connection, then try Restore purchase." },
};

/**
 * Welcome back's Pro row. It runs the same store check as launch and Restore purchase on the Paywall
 * (`proStore.refresh`), so no purchase logic lives here; `welcomeBackPro` maps the answer to the row.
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
  const copy = COPY[row.state];
  const found = row.state === "found";

  return (
    <Card style={{ borderRadius: question.cardCorner, gap: spacing.md }}>
      <View
        accessible
        accessibilityRole="summary"
        accessibilityLabel={`${copy.title}. ${copy.subtitle}`}
        accessibilityLiveRegion="polite"
        style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}
      >
        <View
          style={{
            width: size.tile,
            height: size.tile,
            borderRadius: radius.tile,
            backgroundColor: found ? colors.accent : colors.sunk,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {row.state === "checking" ? (
            <ActivityIndicator size="small" color={colors.iconFaint} />
          ) : (
            <Ionicons
              name={found ? "checkmark" : "lock-closed-outline"}
              size={size.icon}
              color={found ? colors.onAccent : colors.ink}
            />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.body, fontFamily: fontFamily.semibold }}>{copy.title}</Text>
          <Text tone="muted" style={{ fontSize: fontSize.caption, lineHeight: lineHeight.detail }}>
            {copy.subtitle}
          </Text>
        </View>
      </View>
      {row.showRestore ? <Button label="Restore purchase" variant="outlined" stretch onPress={restore} /> : null}
    </Card>
  );
}
