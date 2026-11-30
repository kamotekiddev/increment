import { useState } from "react";
import { AccessibilityInfo, Pressable, View } from "react-native";

import { Text } from "@/components";
import { DAY_LABELS, DISPLAY_ORDER } from "@/routines/routineDays";
import { borderWidth, fontFamily, fontSize, opacity, question, radius, useColors } from "@/theme";

import { MAX_DAYS, MIN_DAYS, scheduleCount, scheduleHint, setScheduleCount, toggleScheduleDay } from "./questionsDraft";
import { InfoNote, QuestionShell } from "./QuestionParts";
import { useQuestions } from "./useQuestions";

const COUNTS = Array.from({ length: MAX_DAYS - MIN_DAYS + 1 }, (_, i) => MIN_DAYS + i);

/** Schedule (`OnbSchedule`), question 3 of 5: a 2 to 6 count grid and a Sun to Sat picker; the count follows the ticked days. */
export function ScheduleScreen() {
  const colors = useColors();
  const { draft, update } = useQuestions();
  const count = scheduleCount(draft);
  // A refused tick (below 2 or above 6 days) says why, on screen and to a screen reader, instead of doing nothing.
  const [notice, setNotice] = useState<string | null>(null);
  const toggleDay = (day: number) => {
    const next = toggleScheduleDay(draft, day);
    if (next === draft) {
      const message = draft.days.length <= MIN_DAYS ? `Keep at least ${MIN_DAYS} days.` : `${MAX_DAYS} days is the most.`;
      setNotice(message);
      AccessibilityInfo.announceForAccessibility(message);
      return;
    }
    setNotice(null);
    update(() => next);
  };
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
                setNotice(null);
                update((d) => setScheduleCount(d, n));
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
        <View style={{ flexDirection: "row", gap: question.dayGap }}>
          {DISPLAY_ORDER.map((day) => {
            const checked = draft.days.includes(day);
            return (
              <Pressable
                key={day}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={DAY_LABELS[day]}
                onPress={() => toggleDay(day)}
                style={({ pressed }) => ({
                  flex: 1,
                  height: question.dayHeight,
                  borderRadius: radius.pill,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: checked ? colors.accentTint : colors.card,
                  borderWidth: borderWidth.outline,
                  borderColor: checked ? colors.accent : colors.card,
                  opacity: pressed ? opacity.pressed : 1,
                })}
              >
                <Text
                  numberOfLines={1}
                  style={{ fontSize: fontSize.label, fontFamily: fontFamily.semibold, color: checked ? colors.accent : colors.inkMuted }}
                >
                  {DAY_LABELS[day]}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {notice ? (
          <Text tone="muted" accessibilityLiveRegion="polite" style={{ fontSize: fontSize.small, paddingHorizontal: question.daysLabelInset }}>
            {notice}
          </Text>
        ) : null}
      </View>
      <InfoNote>{`${scheduleHint(count)} You can move days around anytime.`}</InfoNote>
    </QuestionShell>
  );
}
