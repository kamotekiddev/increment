import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useNavigation } from "expo-router";
import { useRef } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AUTO_BACKUP_PATH } from "@/backup/backupPro";
import { Button, Text } from "@/components";
import { fontFamily, fontSize, lineHeight, opacity, progressPage, radius, routinePage, spacing, useColors } from "@/theme";

import { proScreensOnTop } from "./proRoutes";

/** How long a closing Pro screen needs before the next push (the same wait as the limit pop-up's). */
const DISMISS_SETTLE_MS = 350;

/** What Pro includes, as listed on Pro unlocked. */
const INCLUDED = ["Unlimited routines", "Charts and records", "Automatic backups", "Custom exercises and export"];

/**
 * Pro unlocked: shown once each time Pro switches on. Start using Pro dismisses it together with the
 * Paywall under it, if any, and returns to the screen the Paywall was opened from.
 */
export function ProUnlockedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const opening = useRef(false);

  function leave() {
    const routes = navigation.getState()?.routes ?? [];
    const count = Math.max(1, proScreensOnTop(routes.map((r) => r.name)));
    if (router.canDismiss()) router.dismiss(count);
    else router.replace("/");
  }

  function startUsingPro() {
    leave();
  }

  /**
   * Closes Pro unlocked (and the Paywall under it) like Start using Pro, then opens Automatic backups. The push waits
   * a fixed time for the dismissal to settle (the same way the limit pop-up waits before opening the Paywall), so it
   * lands on the stack of the screen the Paywall was opened from and not on a stack that is still closing.
   */
  function turnOnAutomaticBackups() {
    if (opening.current) return;
    opening.current = true;
    leave();
    setTimeout(() => {
      opening.current = false;
      router.push(AUTO_BACKUP_PATH);
    }, DISMISS_SETTLE_MS);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.xxl + spacing.sm,
          paddingHorizontal: routinePage.side,
          paddingBottom: routinePage.pinnedClearance + spacing.xxl,
        }}
      >
        <Text tone="accent" style={{ paddingHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
          Lifetime access
        </Text>
        <Text
          accessibilityRole="header"
          style={{ marginTop: spacing.xs, paddingHorizontal: 2, fontFamily: fontFamily.bold, fontSize: routinePage.titleSize, lineHeight: routinePage.titleLine, letterSpacing: -1 }}
        >
          Pro unlocked
        </Text>
        <Text tone="muted" style={{ marginTop: spacing.snug, marginHorizontal: 2, fontSize: fontSize.body, lineHeight: 22 }}>
          Thanks for supporting Increment. All of this is yours now, forever.
        </Text>
        <View
          accessibilityLabel="Now unlocked"
          style={{ marginTop: spacing.xl, paddingHorizontal: routinePage.side, borderRadius: radius.panel, backgroundColor: colors.card }}
        >
          {INCLUDED.map((item, i) => (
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
        <Text
          tone="muted"
          accessibilityRole="header"
          style={{ marginTop: spacing.xl, marginBottom: spacing.sm, marginHorizontal: 2, fontFamily: fontFamily.semibold, fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}
        >
          Recommended first step
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Turn on automatic backups"
          onPress={turnOnAutomaticBackups}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.md,
            minHeight: 64,
            paddingVertical: 10,
            paddingLeft: routinePage.side,
            paddingRight: 14,
            borderRadius: radius.panel,
            backgroundColor: colors.card,
            opacity: pressed ? opacity.pressed : 1,
          })}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>Turn on automatic backups</Text>
            <Text tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
              Takes 10 seconds.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.iconFaint} />
        </Pressable>
      </ScrollView>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.bgClear, colors.bg, colors.bg]}
        locations={[0, 0.55, 1]}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: routinePage.pinnedClearance + spacing.xxl }}
      />
      <View style={{ position: "absolute", left: routinePage.side, right: routinePage.side, bottom: Math.max(insets.bottom, routinePage.pinnedBottom - spacing.sm) }}>
        <Button label="Start using Pro" large onPress={startUsingPro} />
      </View>
    </View>
  );
}
