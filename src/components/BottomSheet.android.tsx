import { RNHostView } from "@expo/ui";
import { Column, Host, ModalBottomSheet, type ModalBottomSheetRef } from "@expo/ui/jetpack-compose";
import { padding } from "@expo/ui/jetpack-compose/modifiers";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";

import { chooseSheet, radius, sheetMaxHeightFraction, spacing, useColors } from "@/theme";

export interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  children: ReactNode;
}

/**
 * The Android bottom sheet (Metro picks this file over `BottomSheet.tsx`). `@expo/ui`'s own `BottomSheet` leaves
 * Material's "partially expanded" state on when no snap point is given, so a tall sheet stops at about half the
 * screen with its button below the fold. This one skips that state: the sheet is as tall as its content, up to the
 * screen. The content goes in an `RNHostView`, as on iOS.
 */
/** The canvas draws the grabber 10 from the top and 18 above the title; Material's own handle pads itself to 48, so this one is drawn here. */
const GRABBER_TOP = 10;
const GRABBER_GAP = 18;

export function BottomSheet({ visible, onDismiss, children }: BottomSheetProps) {
  const colors = useColors();
  const { height } = useWindowDimensions();
  const sheetRef = useRef<ModalBottomSheetRef>(null);
  const [mounted, setMounted] = useState(visible);
  // Bumped when a hide is cut short by a reopen: the half-hidden Material sheet is dropped and a fresh one shown.
  const [generation, setGeneration] = useState(0);

  // Mount as soon as it is asked for; on hide, let the sheet slide out first (below), then unmount.
  if (visible && !mounted) setMounted(true);
  useEffect(() => {
    if (visible) return;
    let cancelled = false;
    let finished = false;
    sheetRef.current?.hide().then(() => {
      finished = true;
      if (!cancelled) setMounted(false);
    });
    return () => {
      cancelled = true;
      if (!finished) setGeneration((g) => g + 1);
    };
  }, [visible]);

  if (!mounted) return null;
  return (
    <Host style={StyleSheet.absoluteFill} pointerEvents="none">
      <ModalBottomSheet key={generation} ref={sheetRef} onDismissRequest={onDismiss} skipPartiallyExpanded showDragHandle={false} containerColor={colors.bg}>
        <Column modifiers={[padding(0, 0, 0, 0)]}>
          <RNHostView matchContents={{ vertical: true }}>
            {/* At large text the content can be taller than the screen: it scrolls so every button stays reachable. */}
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{ maxHeight: height * sheetMaxHeightFraction }}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingTop: GRABBER_TOP, paddingBottom: spacing.xl, gap: spacing.lg }}
            >
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{ alignSelf: "center", width: chooseSheet.grabberWidth, height: chooseSheet.grabberHeight, borderRadius: radius.pill, backgroundColor: colors.lineStrong, marginBottom: GRABBER_GAP - spacing.lg }}
              />
              {children}
            </ScrollView>
          </RNHostView>
        </Column>
      </ModalBottomSheet>
    </Host>
  );
}
