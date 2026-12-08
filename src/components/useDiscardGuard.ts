import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { BackHandler } from "react-native";

/**
 * Close handling for an editing screen. `close` is for the ✕: it leaves at once when nothing changed and otherwise opens
 * the Discard changes sheet. The Android back gesture does the same while the screen is focused. Spread `sheetProps`
 * onto `DiscardChangesSheet`.
 */
export function useDiscardGuard(dirty: boolean) {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    if (dirty) setOpen(true);
    else router.back();
  }, [dirty]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        close();
        return true;
      });
      return () => sub.remove();
    }, [close]),
  );

  return {
    close,
    sheetProps: {
      visible: open,
      onKeep: () => setOpen(false),
      onDiscard: () => {
        setOpen(false);
        router.back();
      },
    },
  };
}
