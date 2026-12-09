import { useEffect, useRef, useState } from "react";
import { Animated, PanResponder, useWindowDimensions, View } from "react-native";

import { Text } from "@/components";
import { fontFamily, fontSize, lineHeight, minTouch, radius, routinePage, useColors } from "@/theme";

import { canMoveExercise } from "./canMoveExercise";
import { moveHandleLabel, stepIndex } from "./reorderSteps";
import type { ExerciseSetup } from "./routineSetup";
import { setupSubtitle } from "./setupText";

export interface ReorderRow extends ExerciseSetup {
  key: string;
  name: string;
}

export interface ReorderListProps {
  rows: readonly ReorderRow[];
  /** Moves the row at `from` to `to` (drag end, or the screen reader's move up / move down). */
  onMove: (from: number, to: number) => void;
  /** Tells the page to stop scrolling while a row is held. */
  onDragging?: (dragging: boolean) => void;
}


/**
 * Exercises in one white card, each with a handle to drag. The held row follows the finger and the others slide out
 * of its way; letting go calls `onMove` once. A screen reader moves a row with its Move up / Move down actions.
 */
export function ReorderList({ rows, onMove, onDragging }: ReorderListProps) {
  const colors = useColors();
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const [dy] = useState(() => new Animated.Value(0));
  // Every row has one height, so a drag can tell where it lands; it grows with the system text size so names can wrap.
  const { fontScale } = useWindowDimensions();
  const H = Math.round(routinePage.reorderRow * Math.max(1, fontScale));
  return (
    <View accessibilityLabel="Exercise order" style={{ paddingLeft: routinePage.side, paddingRight: 12, borderRadius: radius.panel, backgroundColor: colors.card }}>
      {rows.map((row, index) => (
        <ReorderItem
          key={row.key}
          row={row}
          index={index}
          count={rows.length}
          dy={dy}
          height={H}
          drag={drag}
          onStart={() => {
            dy.setValue(0);
            setDrag({ from: index, to: index });
            onDragging?.(true);
          }}
          onTarget={(to) => setDrag((d) => (d && d.to !== to ? { ...d, to } : d))}
          onEnd={(to) => {
            setDrag(null);
            dy.setValue(0);
            onDragging?.(false);
            if (to !== index) onMove(index, to);
          }}
          onStep={(to) => onMove(index, to)}
        />
      ))}
    </View>
  );
}

function ReorderItem({
  row,
  index,
  count,
  dy,
  height: H,
  drag,
  onStart,
  onTarget,
  onEnd,
  onStep,
}: {
  row: ReorderRow;
  index: number;
  count: number;
  dy: Animated.Value;
  height: number;
  drag: { from: number; to: number } | null;
  onStart: () => void;
  onTarget: (to: number) => void;
  onEnd: (to: number) => void;
  onStep: (to: number) => void;
}) {
  const colors = useColors();
  // The responder is made once, so it reads the current props through a ref.
  const latest = useRef({ index, count, onStart, onTarget, onEnd });
  useEffect(() => {
    latest.current = { index, count, onStart, onTarget, onEnd };
  });
  // The responder is made once and reads the current props through `latest` only inside its handlers, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => {
    const targetOf = (dist: number) => Math.min(latest.current.count - 1, Math.max(0, latest.current.index + Math.round(dist / H)));
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => latest.current.onStart(),
      onPanResponderMove: (_e, g) => {
        dy.setValue(g.dy);
        latest.current.onTarget(targetOf(g.dy));
      },
      onPanResponderRelease: (_e, g) => latest.current.onEnd(targetOf(g.dy)),
      onPanResponderTerminate: () => latest.current.onEnd(latest.current.index),
    });
  });

  const held = drag?.from === index;
  let shift = 0;
  if (drag && !held) {
    if (drag.from < drag.to && index > drag.from && index <= drag.to) shift = -H;
    if (drag.from > drag.to && index >= drag.to && index < drag.from) shift = H;
  }
  const first = index === 0;
  return (
    <Animated.View
      style={[
        {
          height: H,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          borderTopWidth: first || held ? 0 : 1,
          borderTopColor: colors.hairline,
          transform: [{ translateY: held ? dy : shift }],
          zIndex: held ? 2 : 0,
        },
        held && {
          marginLeft: -routinePage.side,
          marginRight: -12,
          paddingLeft: routinePage.side,
          paddingRight: 12,
          borderRadius: radius.panel,
          backgroundColor: colors.card,
          shadowColor: colors.ink,
          shadowOpacity: 0.14,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8,
        },
      ]}
    >
      <Text
        tone={held ? "accent" : "muted"}
        style={{ width: 20, textAlign: "center", fontFamily: fontFamily.semibold, fontSize: fontSize.small }}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {index + 1}
      </Text>
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={2} style={{ fontFamily: fontFamily.semibold, fontSize: fontSize.body, lineHeight: lineHeight.label }}>
          {row.name}
        </Text>
        <Text numberOfLines={1} tone="muted" style={{ fontSize: fontSize.small, lineHeight: lineHeight.subtitle }}>
          {setupSubtitle(row)}
        </Text>
      </View>
      <View
        {...pan.panHandlers}
        accessible
        accessibilityRole="button"
        accessibilityLabel={moveHandleLabel(row.name, index, count)}
        accessibilityActions={[
          ...(canMoveExercise(count, index, "up") ? [{ name: "moveUp", label: "Move up" }] : []),
          ...(canMoveExercise(count, index, "down") ? [{ name: "moveDown", label: "Move down" }] : []),
        ]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === "moveUp") onStep(stepIndex(count, index, "up"));
          if (e.nativeEvent.actionName === "moveDown") onStep(stepIndex(count, index, "down"));
        }}
        style={{ width: minTouch, height: minTouch, marginRight: -10, alignItems: "center", justifyContent: "center" }}
      >
        <View style={{ flexDirection: "row", gap: 4 }}>
          {[0, 1].map((col) => (
            <View key={col} style={{ gap: 4 }}>
              {[0, 1, 2].map((row) => (
                <View key={row} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.iconFaint }} />
              ))}
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}
