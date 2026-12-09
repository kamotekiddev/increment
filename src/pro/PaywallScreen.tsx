import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, AppState, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components";
import {
  fontFamily,
  fontSize,
  lineHeight,
  minTouch,
  opacity,
  progressPage,
  radius,
  routinePage,
  size,
  spacing,
  useColors,
} from "@/theme";

import {
  boughtPendingAfter,
  paywallState,
  routinesRowFree,
  productAfterReload,
  restoreOutcome,
  restoreResult,
  type PaywallButton as PaywallButtonState,
  type PaywallProduct,
} from "./paywallState";
import { buyPro, fetchProProduct, proStore, useProPending } from "./usePro";

/** What Pro adds, top to bottom, as drawn on the canvas. */
const PRO_ADDS = [
  "Unlimited routines",
  "Charts and records",
  "Custom exercises",
  "Automatic backups",
  "Move to a new phone",
  "Export to CSV or PDF",
];

/** The "Pro adds" list: a white card, an accent check before each feature. */
function ProAdds() {
  const colors = useColors();
  return (
    <View accessibilityLabel="Pro adds" style={{ paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card }}>
      {PRO_ADDS.map((item, i) => (
        <View
          key={item}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.md,
            minHeight: progressPage.listRow,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: colors.hairline,
          }}
        >
          <Ionicons name="checkmark" size={18} color={colors.accent} />
          <Text style={{ flex: 1, fontSize: fontSize.body, lineHeight: lineHeight.label }}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

/** The Unlock Pro button: accent, or the pale pending look with a clock. Disabled accent dims; pending doesn't. */
function UnlockButton({ state, onPress }: { state: PaywallButtonState; onPress: () => void }) {
  const colors = useColors();
  const pending = state.look === "pending";
  const ink = pending ? colors.accent : colors.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={state.label}
      accessibilityState={{ disabled: !state.enabled, busy: state.spinner }}
      disabled={!state.enabled}
      onPress={onPress}
      style={({ pressed }) => ({
        alignSelf: "stretch",
        height: size.buttonLarge,
        borderRadius: radius.button,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
        backgroundColor: pending ? colors.accentTint : colors.accent,
        opacity: !state.enabled && !pending ? opacity.disabled : pressed ? opacity.pressed : 1,
      })}
    >
      {state.spinner ? <ActivityIndicator size="small" color={ink} /> : null}
      {pending ? <Ionicons name="time-outline" size={size.icon} color={ink} /> : null}
      <Text style={{ color: ink, fontFamily: fontFamily.semibold, fontSize: fontSize.action }}>{state.label}</Text>
    </Pressable>
  );
}

/**
 * The Paywall: the list of what Pro adds and the one-time purchase. It fetches the store's price on open and on
 * each return to the foreground. Once Pro switches on, Pro unlocked takes its place (`useProUnlockedScreen`).
 */
export function PaywallScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [product, setProduct] = useState<PaywallProduct>({ kind: "loading" });
  const [inFlight, setInFlight] = useState(false);
  const [restoring, setRestoring] = useState(false);
  // iOS reports Ask to Buy only through the buy itself; the store's own pending flag never sees it.
  const [boughtPending, setBoughtPending] = useState(false);
  const storePending = useProPending();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const load = () =>
      void fetchProProduct().then((next) => {
        // A reload that fails keeps a price already shown.
        if (mounted.current) setProduct((previous) => productAfterReload(previous, next));
      });
    load();
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") return;
      load();
      // A declined Ask to Buy only shows as nothing owned: ask, and let the answer end "Payment pending".
      void proStore
        .getState()
        .refresh()
        .then((answer) => {
          if (mounted.current) setBoughtPending((current) => boughtPendingAfter(current, answer));
        });
    });
    return () => {
      mounted.current = false;
      sub.remove();
    };
  }, []);

  const state = paywallState({ product, pending: storePending || boughtPending, inFlight });

  async function unlock() {
    setInFlight(true);
    const result = await buyPro();
    if (result.kind === "purchased" || result.kind === "pending") {
      // Asking the store again switches Pro on (and Pro unlocked replaces this screen) or reports pending.
      await proStore.getState().refresh();
    }
    if (!mounted.current) return;
    setInFlight(false);
    // On Android the store's pending flag covers it, so the button returns to normal if the payment is cancelled.
    if (result.kind === "pending" && Platform.OS === "ios") setBoughtPending(true);
    if (result.kind === "error") {
      Alert.alert("Purchase didn't go through", "You weren't charged. Try again in a moment.", [{ text: "OK" }]);
    }
  }

  /**
   * Restore purchase: the same check as at launch. Found switches Pro on, and Pro unlocked replaces this
   * screen; pending sets the store's pending flag, which gives the Payment pending state. Nothing found
   * and no answer get one alert.
   */
  async function restore() {
    setRestoring(true);
    const answer = await proStore.getState().refresh();
    if (!mounted.current) return;
    setRestoring(false);
    setBoughtPending((current) => boughtPendingAfter(current, answer));
    const result = restoreResult(restoreOutcome(answer), Platform.OS);
    if (result.kind === "alert") Alert.alert(result.title, result.body, [{ text: "OK" }]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.sm,
          paddingHorizontal: routinePage.side,
          paddingBottom: insets.bottom + routinePage.pinnedClearance + spacing.xxl,
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: routinePage.topBar }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={() => router.back()}
            style={({ pressed }) => ({
              width: routinePage.topBar,
              height: routinePage.topBar,
              marginLeft: -10,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? opacity.pressed : 1,
            })}
          >
            <Ionicons name="close" size={24} color={colors.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={restoring ? "Checking…" : "Restore purchase"}
            accessibilityState={{ disabled: restoring, busy: restoring }}
            disabled={restoring}
            onPress={() => void restore()}
            style={({ pressed }) => ({
              minHeight: minTouch,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              opacity: pressed ? opacity.pressed : 1,
            })}
          >
            {restoring ? <ActivityIndicator size="small" color={colors.iconFaint} /> : null}
            <Text
              tone="accent"
              style={[{ fontFamily: fontFamily.semibold, fontSize: fontSize.label }, restoring && { color: colors.iconFaint }]}
            >
              {restoring ? "Checking…" : "Restore purchase"}
            </Text>
          </Pressable>
        </View>
        <Text
          accessibilityRole="header"
          style={{ marginTop: 14, paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
        >
          Increment Pro
        </Text>
        <Text tone="muted" style={{ marginTop: spacing.snug, marginHorizontal: 2, fontSize: fontSize.body, lineHeight: 22 }}>
          Pay once and keep it forever.
        </Text>
        <Text
          tone="muted"
          accessibilityRole="header"
          style={{ marginTop: 22, marginBottom: spacing.sm, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
        >
          Pro adds
        </Text>
        <ProAdds />
        <Text tone="muted" style={{ marginTop: 14, marginHorizontal: 2, fontSize: fontSize.small, lineHeight: 20 }}>
          {`Free always keeps the exercise library, unlimited logging and ${routinesRowFree()} routines.`}
        </Text>
      </ScrollView>
      <View
        style={{
          position: "absolute",
          left: routinePage.side,
          right: routinePage.side,
          bottom: Math.max(insets.bottom, routinePage.pinnedBottom - spacing.sm),
          alignItems: "center",
          gap: 10,
        }}
      >
        <UnlockButton state={state} onPress={() => void unlock()} />
        <Text
          tone={state.lineStrong ? "soft" : "muted"}
          style={{
            fontFamily: state.lineStrong ? fontFamily.medium : fontFamily.regular,
            fontSize: fontSize.caption,
            lineHeight: lineHeight.detail,
            textAlign: "center",
          }}
        >
          {state.line}
        </Text>
      </View>
    </View>
  );
}
