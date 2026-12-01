import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, PanResponder, View } from "react-native";

import { useReduceMotion } from "@/a11y/useReduceMotion";
import { Text } from "@/components";
import { deck, radius, size, spacing, useColors } from "@/theme";

import { deckPositionLabel } from "./todayText";
import { RoutineHeroCard } from "./RoutineHeroCard";
import type { TodayCard } from "./todayState";

/**
 * The Today cards. One card is a plain card. Two or more form a deck: the top card plus up to two
 * layers underneath. Drag the top card sideways and the next one rises, grows and fills with colour;
 * past a threshold (or a flick) the top card flies off to the back. Screen readers get a "next
 * routine" action instead of the swipe.
 */
interface DeckProps {
  cards: TodayCard[];
  onStart: (card: TodayCard) => void;
  /** Called with the card now on top: at mount and after each swap, never per drag frame. */
  onTopChange?: (card: TodayCard) => void;
}

/** Reports the top card when its Routine changes (the card object is rebuilt on every Today read, so only the id is a trigger). */
function useReportTop(card: TodayCard, onTopChange: DeckProps["onTopChange"]) {
  const latest = useRef({ card, onTopChange });
  useEffect(() => {
    latest.current = { card, onTopChange };
  });
  const routineId = card.routineId;
  useEffect(() => {
    latest.current.onTopChange?.(latest.current.card);
  }, [routineId]);
}

export function RoutineDeck({ cards, onStart, onTopChange }: DeckProps) {
  if (cards.length === 1) return <SingleCard card={cards[0]} onStart={onStart} onTopChange={onTopChange} />;
  return <Deck cards={cards} onStart={onStart} onTopChange={onTopChange} />;
}

function SingleCard({ card, onStart, onTopChange }: { card: TodayCard; onStart: DeckProps["onStart"]; onTopChange: DeckProps["onTopChange"] }) {
  useReportTop(card, onTopChange);
  return <RoutineHeroCard card={card} onStart={() => onStart(card)} />;
}

function Deck({ cards, onStart, onTopChange }: DeckProps) {
  const colors = useColors();
  const [x] = useState(() => new Animated.Value(0));
  const [index, setIndex] = useState(0);
  const reduceMotion = useReduceMotion();
  const n = cards.length;
  const top = index % n;
  useReportTop(cards[top], onTopChange);

  // Swipe and the "Next routine" action both end in a new `top`, so announce from here (not at mount).
  const shownTop = useRef(top);
  const topName = cards[top].name;
  useEffect(() => {
    if (shownTop.current === top) return;
    shownTop.current = top;
    AccessibilityInfo.announceForAccessibility(deckPositionLabel(top + 1, n, topName));
  }, [top, n, topName]);

  // x resets here, in the same frame the new top card is drawn, so the revealed content never
  // drops to opacity 0 for a frame between the fly-off ending and the swap.
  useLayoutEffect(() => {
    x.setValue(0);
  }, [top, x]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > deck.panStart && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderMove: Animated.event([null, { dx: x }], { useNativeDriver: false }),
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) > deck.swipeDistance || Math.abs(g.vx) > deck.flickVelocity) {
            Animated.timing(x, {
              toValue: Math.sign(g.dx || g.vx) * deck.flyDistance,
              duration: reduceMotion ? 0 : deck.flyDuration,
              useNativeDriver: false,
            }).start(() => setIndex((i) => (i + 1) % n));
          } else {
            // Reduce motion: snap back instead of springing.
            if (reduceMotion) x.setValue(0);
            else Animated.spring(x, { toValue: 0, useNativeDriver: false }).start();
          }
        },
      }),
    [x, n, reduceMotion],
  );

  const order = cards.map((_, i) => cards[(top + i) % n]);
  const rotate = x.interpolate({
    inputRange: [-deck.tiltDistance, 0, deck.tiltDistance],
    outputRange: [`-${deck.tilt}deg`, "0deg", `${deck.tilt}deg`],
  });
  // 0 at rest, 1 once the top card is dragged revealDistance either way: how far the deck has opened.
  const p = x.interpolate({ inputRange: [-deck.revealDistance, 0, deck.revealDistance], outputRange: [1, 0, 1], extrapolate: "clamp" });
  const next = () => {
    setIndex((i) => (i + 1) % n);
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View
        style={{ height: deck.cardHeight + deck.offset * 2 }}
      >
        {order
          .map((card, depth) => ({ card, depth }))
          .reverse()
          .map(({ card, depth }) => {
            const base = { position: "absolute" as const, left: 0, right: 0, top: 0, height: deck.cardHeight };
            if (depth === 0) {
              return (
                <Animated.View key={card.routineId} {...pan.panHandlers} style={[base, { transform: [{ translateX: x }, { rotate }] }]}>
                  <Animated.View style={{ flex: 1, opacity: 1 }}>
                    <RoutineHeroCard card={card} onStart={() => onStart(card)} fill deckPosition={{ position: top + 1, total: n }} onNext={next} />
                  </Animated.View>
                </Animated.View>
              );
            }
            const slotNow = Math.min(depth, 2);
            // Each layer moves up one slot as the top card is dragged away.
            const slot = p.interpolate({ inputRange: [0, 1], outputRange: [slotNow, slotNow - 1] });
            const offsetY = slot.interpolate({ inputRange: [0, 1, 2], outputRange: [0, deck.offset, deck.offset * 2] });
            const scale = slot.interpolate({ inputRange: [0, 1, 2], outputRange: [...deck.scales] });
            const tint = slot.interpolate({ inputRange: [0, 1, 2], outputRange: [colors.accent, colors.accentLayer1, colors.accentLayer2] });
            return (
              <Animated.View
                key={card.routineId}
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={[base, { top: offsetY, transform: [{ scale }], backgroundColor: tint, borderRadius: radius.card }]}
              >
                {depth === 1 ? (
                  <Animated.View style={{ flex: 1, opacity: p }}>
                    <RoutineHeroCard card={card} onStart={() => onStart(card)} fill />
                  </Animated.View>
                ) : null}
              </Animated.View>
            );
          })}
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: spacing.sm }}
      >
        {cards.map((card, i) => (
          <View
            key={card.routineId}
            style={{
              width: i === top ? deck.dotActiveWidth : size.dot,
              height: size.dot,
              borderRadius: radius.pill,
              backgroundColor: i === top ? colors.accent : colors.lineStrong,
            }}
          />
        ))}
        <Text variant="caption" tone="muted">{`${top + 1} of ${n} · swipe`}</Text>
      </View>
    </View>
  );
}
