import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { BackHandler, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@/components";
import { daysLabel } from "@/routines/routineDays";
import { DEFAULT_REMINDER_TIME_MIN } from "@/settings/reminderSetting";
import { formatReminderTime } from "@/settings/reminderTime";
import { ReminderTimeSheet } from "@/settings/ReminderTimeSheet";
import { fontFamily, fontSize, lineHeight, minTouch, onboardingGutter, opacity, quickStart, spacing, useColors, yourPlan } from "@/theme";

import { OnboardingFooter, OnboardingTitle, useFooterSpace } from "./OnboardingParts";
import { ChoiceCard, ChoiceGroup } from "./QuestionParts";
import { onboardingStore } from "./useOnboarded";

/** The quick time choices, in minutes after midnight. 6:00 PM is the stored default and starts selected. */
const TIME_CHOICES = [
  { minutes: 420, icon: "sunny-outline", description: "Morning" },
  { minutes: 720, icon: "partly-sunny-outline", description: "Midday" },
  { minutes: DEFAULT_REMINDER_TIME_MIN, icon: "moon-outline", description: "Evening" },
] as const;

/**
 * Reminders step (`OnbReminders`): shown once after Start training when the saved plan has routine days. It sits outside the root
 * gate (the flag is already set), so this screen closes itself: Turn on reminders asks the notification permission and switches the
 * Settings reminder on at the picked time; Not now writes nothing. Both open Today. There is no Back to the saved plan; Android's
 * Back counts as Not now.
 */
export function RemindersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const footer = useFooterSpace(yourPlan.footerSpace);
  // Closing resets the store's days to 0 before this screen leaves, so keep the days it opened with.
  const [shownDays] = useState(() => onboardingStore.getState().remindersStepDays);
  const [minutes, setMinutes] = useState<number>(DEFAULT_REMINDER_TIME_MIN);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const leaving = useRef(false);
  const isOther = !TIME_CHOICES.some((c) => c.minutes === minutes);

  function leave() {
    if (leaving.current) return;
    leaving.current = true;
    // The tabs (Today) sit right under this screen in the stack.
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  function notNow() {
    if (leaving.current || busy) return;
    onboardingStore.getState().closeRemindersStep();
    leave();
  }

  async function turnOn() {
    if (leaving.current || busy) return;
    setBusy(true);
    await onboardingStore.getState().turnOnReminders(minutes);
    leave();
  }

  // Opened with nothing to show (a stale route): go to Today.
  useEffect(() => {
    if (shownDays === 0) leave();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      notNow();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  const dayText = daysLabel(shownDays);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, spacing.xl) + spacing.xl,
          paddingHorizontal: onboardingGutter,
          paddingBottom: footer.paddingBottom,
          gap: quickStart.remindersGap,
        }}
      >
        <View style={{ gap: spacing.snug, paddingHorizontal: quickStart.headingInset }}>
          <OnboardingTitle look="quickStart">When should we remind you?</OnboardingTitle>
          <Text tone="muted" style={{ fontSize: fontSize.body, lineHeight: lineHeight.action }}>
            {`On your training days: ${dayText}. You can change this any time in Settings.`}
          </Text>
        </View>

        <ChoiceGroup label="Reminder time">
          {TIME_CHOICES.map((choice) => (
            <ChoiceCard
              key={choice.minutes}
              icon={choice.icon}
              title={formatReminderTime(choice.minutes)}
              description={choice.description}
              selected={minutes === choice.minutes}
              onPress={() => setMinutes(choice.minutes)}
            />
          ))}
          <ChoiceCard
            icon="time-outline"
            title={isOther ? formatReminderTime(minutes) : "Other"}
            description={isOther ? "Your time" : "Pick a time"}
            selected={isOther}
            silent
            onPress={() => setPickerOpen(true)}
          />
        </ChoiceGroup>
      </ScrollView>

      <OnboardingFooter gap={quickStart.footerGap} onHeight={footer.onHeight}>
        <Button label="Turn on reminders" large stretch disabled={busy} onPress={() => void turnOn()} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Not now"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={notNow}
          style={({ pressed }) => ({ alignSelf: "center", minHeight: minTouch, justifyContent: "center", paddingHorizontal: spacing.lg, opacity: pressed ? opacity.pressed : 1 })}
        >
          <Text tone="muted" style={{ fontSize: fontSize.label, fontFamily: fontFamily.medium }}>
            Not now
          </Text>
        </Pressable>
      </OnboardingFooter>

      <ReminderTimeSheet
        visible={pickerOpen}
        minutes={minutes}
        onDismiss={() => setPickerOpen(false)}
        onSave={(picked) => {
          setPickerOpen(false);
          setMinutes(picked);
        }}
      />
    </View>
  );
}
