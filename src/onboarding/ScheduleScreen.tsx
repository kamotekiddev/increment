import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Platform, Pressable, View } from "react-native";

import { Text } from "@/components";
import { haptic } from "@/haptics";
import { DAY_LABELS, DISPLAY_ORDER, dayName } from "@/routines/routineDays";
import { borderWidth, fontFamily, fontSize, minTouch, opacity, question, radius, useColors } from "@/theme";

import { MAX_DAYS, MIN_DAYS, scheduleCount, scheduleHint, setScheduleCount, toggleScheduleDay } from "./questionsDraft";
import { choiceChangesValue } from "./choiceTick";
import { InfoNote, QuestionShell } from "./QuestionParts";
import { questionsStore, useQuestions } from "./useQuestions";

const COUNTS = Array.from({ length: MAX_DAYS - MIN_DAYS + 1 }, (_, i) => MIN_DAYS + i);

/** Schedule (`OnbSchedule`), question 3 of 5: a 2 to 6 count grid and a Sun to Sat picker; the count follows the ticked days. */
export function ScheduleScreen() {
  const colors = useColors();
  const { draft, update } = useQuestions();
  const count = scheduleCount(draft);
  // A refused tick (below 2 or above 6 days) says why, on screen and to a screen reader, instead of doing nothing.
  const [notice, setNotice] = useState<{ text: string; id: number } | null>(null);
  // True once a refusal notice was announced for this tap, so the hint effect does not announce on top of it.
  const noticeAnnounced = useRef(false);
  const toggleDay = (day: number) => {
    noticeAnnounced.current = false;
    // Work from the store's latest draft (not this render's), so two quick taps never undo each other.
    const before = questionsStore.getState().draft;
    update((d) => toggleScheduleDay(d, day));
    if (questionsStore.getState().draft !== before) {
      setNotice(null);
      haptic("choiceChanged");
      return;
    }
    const text = before.days.length <= MIN_DAYS ? `Keep at least ${MIN_DAYS} days.` : `${MAX_DAYS} days is the most.`;
    setNotice((n) => ({ text, id: (n?.id ?? 0) + 1 }));
    // iOS has no live regions: announce it. Android reads the live region below (a new key each refusal), so no second announce.
    noticeAnnounced.current = true;
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(text);
  };
  const hint = `${scheduleHint(count)} You can move days around anytime.`;
  // The hint changes with the count. Android reads it as a live region; iOS has none, so announce it (not on first show).
  const shownCount = useRef(count);
  useEffect(() => {
    if (shownCount.current === count) return;
    shownCount.current = count;
    if (noticeAnnounced.current) return;
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(hint);
  }, [count, hint]);
  return (
    <QuestionShell step="schedule" title="How many days a week can you train?" lead="Pick what you can keep up, not your best week.">
      <View accessibilityRole="radiogroup" accessibilityLabel="Days per week" style={{ flexDirection: "row", gap: question.countGap }}>
        {COUNTS.map((n) => {
          const selected = n === count;
          return (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ selected, checked: selected }}
              accessibilityLabel={`${n} days`}
              onPress={() => {
                noticeAnnounced.current = false;
                setNotice(null);
                update((d) => setScheduleCount(d, n));
                if (choiceChangesValue(selected, false)) haptic("choiceChanged");
              }}
              style={({ pressed }) => ({
                flex: 1,
                height: question.countHeight,
                borderRadius: question.countCorner,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: selected ? colors.accent : colors.card,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <Text style={{ fontSize: fontSize.screen, fontFamily: fontFamily.semibold, color: selected ? colors.onAccent : colors.ink }}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ gap: question.daysLabelGap, paddingTop: question.daysPadTop }}>
        <Text accessibilityRole="header" style={{ fontSize: fontSize.body, fontFamily: fontFamily.semibold, paddingHorizontal: question.daysLabelInset }}>
          Which days?
        </Text>
        {/* No gap between the buttons: each one is a full 1/7 of the row (about 45 dp on a 360 dp phone, over the 44 dp minimum) and the visible pill is inset by half the old gap. */}
        <View style={{ flexDirection: "row" }}>
          {DISPLAY_ORDER.map((day) => {
            const checked = draft.days.includes(day);
            return (
              <Pressable
                key={day}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={dayName(day)}
                onPress={() => toggleDay(day)}
                style={({ pressed }) => ({
                  flex: 1,
                  minHeight: minTouch,
                  paddingHorizontal: question.dayGap / 2,
                  opacity: pressed ? opacity.pressed : 1,
                })}
              >
                <View
                  style={{
                    height: question.dayHeight,
                    borderRadius: radius.pill,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: checked ? colors.accentTint : colors.card,
                    borderWidth: borderWidth.outline,
                    borderColor: checked ? colors.accent : colors.card,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: fontSize.label, fontFamily: fontFamily.semibold, color: checked ? colors.accent : colors.inkMuted }}
                  >
                    {DAY_LABELS[day]}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        {/* Always mounted, so TalkBack reads a change to it (a live region mounted with its text may stay silent). The invisible mark on every other refusal makes a repeat a change too. */}
        <Text tone="muted" accessibilityLiveRegion="polite" style={{ fontSize: fontSize.small, paddingHorizontal: question.daysLabelInset }}>
          {notice ? `${notice.text}${notice.id % 2 === 0 ? "\u200B" : ""}` : ""}
        </Text>
      </View>
      <InfoNote live>{hint}</InfoNote>
    </QuestionShell>
  );
}
