import { useEffect, useMemo, useRef, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { AccessibilityInfo, Platform, Pressable, View } from "react-native";

import { Text } from "@/components";
import { haptic } from "@/haptics";
import { DISPLAY_ORDER, dayName } from "@/routines/routineDays";
import { fontFamily, fontSize, opacity, question, spacing, useColors } from "@/theme";

import { MAX_DAYS, MIN_DAYS, scheduleCount, splitFor, toggleScheduleDay } from "./questionsDraft";
import { generatePlan } from "./planGenerator";
import { QuestionShell } from "./QuestionParts";
import { questionsStore, useQuestions } from "./useQuestions";

/** Schedule (`OnbSchedule`), question 3 of 5: a Sun to Sat list in one card, each ticked day showing the routine it gets; the summary under it follows the ticked days. */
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
  const split = splitFor(count);
  const summary = `${count} days a week, ${split}. You can move days around anytime.`;
  // The routine each ticked day gets, from the plan these answers would make.
  const routineByDay = useMemo(() => {
    const map = new Map<number, string>();
    for (const routine of generatePlan(draft)) {
      for (let day = 0; day < 7; day++) if (routine.days & (1 << day)) map.set(day, routine.name);
    }
    return map;
  }, [draft]);
  // The summary changes with the count. Android reads it as a live region; iOS has none, so announce it (not on first show).
  const shownCount = useRef(count);
  useEffect(() => {
    if (shownCount.current === count) return;
    shownCount.current = count;
    if (noticeAnnounced.current) return;
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(summary);
  }, [count, summary]);
  return (
    <QuestionShell step="schedule" title="Which days can you train?" lead="Pick what you can keep up, not your best week.">
      <View accessibilityRole="list" accessibilityLabel="Training days" style={{ backgroundColor: colors.card, borderRadius: question.cardCorner, overflow: "hidden" }}>
        {DISPLAY_ORDER.map((day, i) => {
          const checked = draft.days.includes(day);
          const routine = routineByDay.get(day);
          return (
            <Pressable
              key={day}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              accessibilityLabel={checked && routine ? `${dayName(day)}, ${routine}` : dayName(day)}
              onPress={() => toggleDay(day)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: question.dayRowGap,
                minHeight: question.dayRowHeight,
                paddingHorizontal: question.dayRowPadH,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.hairline,
                opacity: pressed ? opacity.pressed : 1,
              })}
            >
              <View
                style={{
                  width: question.dayCheck,
                  height: question.dayCheck,
                  borderRadius: question.dayCheckCorner,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: checked ? colors.accent : "transparent",
                  borderWidth: checked ? 0 : 2,
                  borderColor: colors.lineStrong,
                }}
              >
                {checked ? <Ionicons name="checkmark" size={question.dayCheckGlyph} color={colors.onAccent} /> : null}
              </View>
              <Text numberOfLines={1} style={{ flex: 1, fontSize: fontSize.lead, fontFamily: checked ? fontFamily.semibold : fontFamily.medium, color: checked ? colors.ink : colors.inkSoft }}>
                {dayName(day)}
              </Text>
              <Text numberOfLines={1} style={{ flexShrink: 1, maxWidth: "50%", fontSize: fontSize.small, fontFamily: checked ? fontFamily.semibold : fontFamily.medium, color: checked ? colors.accent : colors.inkMuted }}>
                {checked ? (routine ?? split) : "Rest"}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ gap: question.daysSummaryGap, paddingTop: spacing.xs, paddingHorizontal: question.daysLabelInset }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
          <Text accessibilityLiveRegion="polite" style={{ fontSize: fontSize.body, fontFamily: fontFamily.semibold }}>
            {`${count} days a week`}
          </Text>
          <Text tone="accent" style={{ fontSize: fontSize.small, fontFamily: fontFamily.semibold }}>
            {split}
          </Text>
        </View>
        <Text tone="muted" style={{ fontSize: fontSize.small }}>
          You can move days around anytime.
        </Text>
        {/* Always mounted, so TalkBack reads a change to it (a live region mounted with its text may stay silent). The invisible mark on every other refusal makes a repeat a change too. */}
        <Text tone="muted" accessibilityLiveRegion="polite" style={{ fontSize: fontSize.small }}>
          {notice ? `${notice.text}${notice.id % 2 === 0 ? "\u200B" : ""}` : ""}
        </Text>
      </View>
    </QuestionShell>
  );
}
