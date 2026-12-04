import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, ScrollView, type ScrollViewInstance, useWindowDimensions } from "react-native";

import { useReduceMotion } from "@/a11y/useReduceMotion";
import { deck, train } from "@/theme";

import { deckPositionLabel } from "./todayText";
import { RoutineHeroCard } from "./RoutineHeroCard";
import type { TodayCard } from "./todayState";

/**
 * The Today cards. One card is a plain card. Two or more sit side by side in a carousel: the top
 * card, with the start of the next one peeking in from the right. Swipe sideways to snap to the
 * next one. Screen readers get a "next routine" action as well as the swipe.
 */
interface DeckProps {
  cards: TodayCard[];
  onStart: (card: TodayCard) => void;
  /** Called with the card now on top: at mount and after each swipe, never per scroll frame. */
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
  return <Carousel cards={cards} onStart={onStart} onTopChange={onTopChange} />;
}

function SingleCard({ card, onStart, onTopChange }: { card: TodayCard; onStart: DeckProps["onStart"]; onTopChange: DeckProps["onTopChange"] }) {
  useReportTop(card, onTopChange);
  return <RoutineHeroCard card={card} onStart={() => onStart(card)} />;
}

function Carousel({ cards, onStart, onTopChange }: DeckProps) {
  const { width: screenWidth } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const scroller = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const n = cards.length;
  const top = Math.min(index, n - 1);
  useReportTop(cards[top], onTopChange);

  const cardWidth = screenWidth - train.side * 2 - deck.peek;
  const step = cardWidth + deck.gap;

  // Swipe and the "Next routine" action both end in a new `top`, so announce from here (not at mount).
  const shownTop = useRef(top);
  const topName = cards[top].name;
  useEffect(() => {
    if (shownTop.current === top) return;
    shownTop.current = top;
    AccessibilityInfo.announceForAccessibility(deckPositionLabel(top + 1, n, topName));
  }, [top, n, topName]);

  function settle(x: number) {
    setIndex(Math.max(0, Math.min(n - 1, Math.round(x / step))));
  }

  function next() {
    const i = (top + 1) % n;
    scroller.current?.scrollTo({ x: i * step, animated: !reduceMotion });
    setIndex(i);
  }

  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={step}
      snapToAlignment="start"
      decelerationRate="fast"
      // A slow drag released on a snap point never starts a momentum scroll, so a release at rest settles too; a flick waits for the momentum end.
      onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.x)}
      onScrollEndDrag={(e) => {
        const v = e.nativeEvent.velocity?.x;
        if (v !== undefined && Math.abs(v) < 0.05) settle(e.nativeEvent.contentOffset.x);
      }}
      // Bleeds to the screen's right edge so the next card peeks in; the end padding lets the last card reach the left edge.
      style={{ marginRight: -train.side, flexGrow: 0 }}
      contentContainerStyle={{ gap: deck.gap, paddingRight: deck.peek + train.side }}
    >
      {cards.map((card, i) => (
        <RoutineHeroCard
          key={card.routineId}
          card={card}
          width={cardWidth}
          onStart={() => onStart(card)}
          deckPosition={{ position: i + 1, total: n }}
          onNext={next}
        />
      ))}
    </ScrollView>
  );
}
