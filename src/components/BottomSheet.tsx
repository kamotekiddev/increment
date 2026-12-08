import { BottomSheet as NativeBottomSheet, RNHostView } from "@expo/ui";
import type { ReactNode } from "react";
import { ScrollView, useWindowDimensions } from "react-native";

import { sheetMaxHeightFraction, spacing, useColors } from "@/theme";

export interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  children: ReactNode;
}

/**
 * Side padding is 16, as every canvas sheet draws it; the top and bottom keep 24 around the native handle and safe area.
 * A native bottom sheet over a dimmed backdrop, used for pop-ups, confirmations and pickers.
 *
 * The sheet renders its children inside a native tree (SwiftUI or Compose), so the React Native
 * content goes in an `RNHostView`. Do not use a `Host` here: nested inside the sheet it shows an
 * empty sheet on Android and breaks layout and presses on iOS.
 */
export function BottomSheet({ visible, onDismiss, children }: BottomSheetProps) {
  const colors = useColors();
  const { height } = useWindowDimensions();
  return (
    <NativeBottomSheet isPresented={visible} onDismiss={onDismiss} containerColor={colors.bg} contentPadding={0}>
      <RNHostView matchContents={{ vertical: true }}>
        {/* At large text the content can be taller than the screen: it scrolls so every button stays reachable. */}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: height * sheetMaxHeightFraction }} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.xl, gap: spacing.lg }}>
          {children}
        </ScrollView>
      </RNHostView>
    </NativeBottomSheet>
  );
}
