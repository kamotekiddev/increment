import {
  Sora_400Regular,
  Sora_500Medium,
  Sora_600SemiBold,
  Sora_700Bold,
  Sora_800ExtraBold,
} from "@expo-google-fonts/sora";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { AppState, Platform, View } from "react-native";

import { useReduceMotion } from "@/a11y/useReduceMotion";
import { scheduleAutoBackup } from "@/backup/autoBackupRun";
import { Text } from "@/components";
import { loadOnboardedOnce, takeRoutinesLanding, useOnboarded, useRemindersStepOpen } from "@/onboarding";
import { refreshReminders } from "@/reminders";
import { registerReminderRefresh } from "@/reminders/runRefresh";
import { useDatabase } from "@/db/useDatabase";
import { loadProOnce, proStore, startProStoreChecks, useProUnlockedScreen } from "@/pro";
import { loadAppearanceOnce, loadReminderSettingsOnce, loadUnitOnce, loadWorkoutSettingsOnce } from "@/settings";
import { useReminderTap } from "@/reminders/useReminderTap";
import { spacing, useColors } from "@/theme";
import { setupRestNotifications } from "@/workout/restNotification";

/**
 * A fresh install opens "/" (the tabs), which is protected until onboarding is done. Without an anchor Expo Router falls back to
 * the first screen it finds (the Paywall, a modal, so GO_BACK has nowhere to go); with one it lands on Welcome. Once onboarded,
 * Welcome is protected and the first available screen, the tabs, is used.
 */
export const unstable_settings = { anchor: "welcome" };

SplashScreen.preventAutoHideAsync();
setupRestNotifications();
registerReminderRefresh();

export default function RootLayout() {
  useReminderTap();
  // Loaded at runtime so it also works in Expo Go.
  const [fontsLoaded, fontError] = useFonts({
    Sora_400Regular,
    Sora_500Medium,
    Sora_600SemiBold,
    Sora_700Bold,
    Sora_800ExtraBold,
  });
  const { ready: dbReady, error: openError } = useDatabase();
  // Once the database is ready, read the saved unit, Workout settings and cached Pro state before any screen renders.
  const appearanceError = dbReady ? loadAppearanceOnce() : null;
  const unitError = dbReady ? loadUnitOnce() : null;
  const workoutError = dbReady ? loadWorkoutSettingsOnce() : null;
  const reminderError = dbReady ? loadReminderSettingsOnce() : null;
  const proError = dbReady ? loadProOnce() : null;
  const onboardedError = dbReady ? loadOnboardedOnce() : null;
  const dbError = openError ?? appearanceError ?? unitError ?? workoutError ?? reminderError ?? proError ?? onboardedError;

  const fontsDone = fontsLoaded || fontError != null;
  const done = fontsDone && (dbReady || dbError != null);
  // Pro unlocked shows each time Pro switches on, never over a live workout.
  useProUnlockedScreen(done && !dbError);

  useEffect(() => {
    if (done) SplashScreen.hideAsync();
  }, [done]);

  // Reminders are rescheduled at app start (once the database is ready) and each time the app returns to the foreground.
  // The store is asked about Pro at the same moments, and on each purchase update. Nothing here is awaited.
  useEffect(() => {
    if (!dbReady || dbError) return;
    void refreshReminders();
    scheduleAutoBackup("foreground");
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void refreshReminders();
        scheduleAutoBackup("foreground");
      }
    });
    const stopProChecks = startProStoreChecks();
    // The lock follows Pro, so the schedule is rebuilt each time Pro switches on or off.
    const unsubPro = proStore.subscribe((s, prev) => {
      if (s.isPro !== prev.isPro) void refreshReminders();
    });
    return () => {
      unsubPro();
      sub.remove();
      stopProChecks();
    };
  }, [dbReady, dbError]);

  if (!done) return null;

  if (dbError) return <StartupError message={dbError.message} />;

  return <RootStack />;
}

/** Shown when the database cannot be opened. A child of RootLayout, so RootLayout itself never subscribes to the theme (the startup reads run during its render). */
function StartupError({ message }: { message: string }) {
  const colors = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: "center", padding: spacing.xl, gap: spacing.md }}>
      <Text variant="title">Could not open your data</Text>
      <Text tone="muted">{message}</Text>
    </View>
  );
}

/**
 * Mounted only after the startup reads, so it never subscribes to the onboarding store while `loadOnboardedOnce` sets it
 * during RootLayout's render (a store update from inside a render of a subscribed component is a React error).
 */
function RootStack() {
  const onboarded = useOnboarded();
  const remindersStepOpen = useRemindersStepOpen();
  // iOS follows the system Reduce Motion setting for stack transitions on its own. Android's slide is not known to follow it
  // (to confirm on the phone, ticket 11), so with reduce motion on every Android transition is dropped.
  const reduceMotion = useReduceMotion();
  // Start training sets the flag first, so the Reminders step is not part of the Welcome stack: it sits next to the tabs, opens once they are mounted and
  // closes itself (Turn on reminders or Not now).
  useEffect(() => {
    if (!onboarded || !remindersStepOpen) return;
    // Deferred a tick: in the commit that swaps Welcome for the tabs the guarded "reminders" route is not registered yet.
    const id = setTimeout(() => router.navigate("/reminders"), 0);
    return () => clearTimeout(id);
  }, [onboarded, remindersStepOpen]);
  // "I'll build my own routines" asks to land on Routines. This runs after the commit that swaps Welcome's screens for the
  // tabs, so the protected route exists by now (Start training asks for nothing and lands on Today).
  useEffect(() => {
    if (onboarded && takeRoutinesLanding()) router.navigate("/routines");
  }, [onboarded]);
  return (
    <Stack screenOptions={{ headerShown: false, ...(Platform.OS === "android" && reduceMotion ? { animation: "none" as const } : null) }}>
      {/* Welcome until onboarding is done, then the tabs. Each guard removes the other side from the history, so the
          back button never reaches an empty app. The tabs come first, so a modal declared below never becomes the first screen. */}
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        {/* The Reminders step only opens after Start training has set the flag, so a stale route or link to it before then cannot mount it. */}
        <Stack.Screen name="reminders" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="welcome-back" />
        <Stack.Screen name="goal" />
        <Stack.Screen name="experience" />
        <Stack.Screen name="schedule" />
        <Stack.Screen name="equipment" />
        <Stack.Screen name="units" />
        <Stack.Screen name="your-plan" />
        <Stack.Screen name="quick-start" />
      </Stack.Protected>
      <Stack.Screen name="paywall" options={{ presentation: "fullScreenModal" }} />
      <Stack.Screen name="pro-unlocked" options={{ presentation: "fullScreenModal" }} />
      <Stack.Screen name="backup-ready" options={{ presentation: "modal" }} />
    </Stack>
  );
}
