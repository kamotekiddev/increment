import { useEffect, useRef, useState } from "react";
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from "react-native";

import { Text } from "@/components";
import { fontFamily, radius, spacing, timeWheel, useColors } from "@/theme";

const { item: ITEM, rows: VISIBLE } = timeWheel;
const PAD = ITEM * Math.floor(VISIBLE / 2);

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const PERIODS = ["AM", "PM"];

/**
 * One scrolling column: the item under the highlight is the value; items further away are smaller and fainter.
 * Scroll events are ignored until the column has scrolled to its starting value, so a column that has not been laid
 * out yet can never report a time nobody picked.
 */
function Wheel({ items, index, onIndex, label }: { items: readonly string[]; index: number; onIndex: (index: number) => void; label: string }) {
  const colors = useColors();
  const ref = useRef<ScrollViewInstance>(null);
  const [live, setLive] = useState(index);
  const liveRef = useRef(index);
  const ready = useRef(false);

  const moveTo = (next: number) => {
    liveRef.current = next;
    setLive(next);
    ref.current?.scrollTo({ y: next * ITEM, animated: false });
  };

  // A value set from outside (the saved time when the sheet opens, a reset). A scroll the lifter made already agrees.
  useEffect(() => {
    if (index !== liveRef.current) moveTo(index);
  }, [index]);

  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!ready.current) return;
    const next = Math.min(items.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM)));
    if (next === liveRef.current) return;
    liveRef.current = next;
    setLive(next);
    onIndex(next);
  };

  // Moves to the next or previous value, wrapping round, for a screen reader.
  const step = (by: 1 | -1) => {
    const next = (liveRef.current + by + items.length) % items.length;
    moveTo(next);
    onIndex(next);
  };

  return (
    <ScrollView
      ref={ref}
      style={{ flex: 1, height: ITEM * VISIBLE }}
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM}
      decelerationRate="fast"
      scrollEventThrottle={16}
      onLayout={() => {
        ref.current?.scrollTo({ y: liveRef.current * ITEM, animated: false });
        ready.current = true;
      }}
      onScroll={settle}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: items[live] }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
      contentContainerStyle={{ paddingVertical: PAD }}
    >
      {items.map((item, i) => {
        const distance = Math.abs(i - live);
        return (
          <View key={item} style={{ height: ITEM, alignItems: "center", justifyContent: "center" }}>
            <Text
              style={{
                fontSize: distance === 0 ? timeWheel.active : distance === 1 ? timeWheel.near : timeWheel.far,
                fontFamily: distance === 0 ? fontFamily.bold : fontFamily.medium,
                letterSpacing: -0.4,
                color: distance === 0 ? colors.ink : distance === 1 ? colors.iconFaint : colors.lineStrong,
              }}
            >
              {item}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

/**
 * The Reminder time wheel from the design canvas: hour, minute and AM / PM columns with a highlight bar across the
 * middle row. Drawn the same on iOS and Android. `minutes` is the time in minutes after midnight.
 */
export function TimeWheel({ minutes, onChange }: { minutes: number; onChange: (minutes: number) => void }) {
  const colors = useColors();
  const hour24 = Math.floor(minutes / 60);
  const hourIndex = (hour24 + 11) % 12;
  const minuteIndex = minutes % 60;
  const periodIndex = hour24 >= 12 ? 1 : 0;

  const emit = (h: number, m: number, p: number) => onChange((((h + 1) % 12) + p * 12) * 60 + m);

  return (
    <View style={{ flexDirection: "row", paddingHorizontal: spacing.xl, height: ITEM * VISIBLE }}>
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: spacing.md, right: spacing.md, top: PAD, height: ITEM, borderRadius: radius.sm, backgroundColor: colors.fill }}
      />
      <Wheel label="Hour" items={HOURS} index={hourIndex} onIndex={(h) => emit(h, minuteIndex, periodIndex)} />
      <Wheel label="Minute" items={MINUTES} index={minuteIndex} onIndex={(m) => emit(hourIndex, m, periodIndex)} />
      <Wheel label="AM or PM" items={PERIODS} index={periodIndex} onIndex={(p) => emit(hourIndex, minuteIndex, p)} />
    </View>
  );
}
