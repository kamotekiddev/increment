import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { BackHandler } from "react-native";

export interface DiscardGuardOptions {
  /** Another sheet (delete, remove, limit, setup) is open on the screen: back dismisses it instead of asking to discard. */
  blocked?: boolean;
  /** Dismisses the sheet that makes `blocked` true. */
  onBlockedBack?: () => void;
}

/**
 * Close handling for an editing screen. `close` is for the ✕: it leaves at once when nothing changed and otherwise opens
 * the Discard changes sheet. The Android back gesture does the same while the screen is focused, unless another sheet
 * is `blocked`, which it dismisses instead. Spread `sheetProps` onto `DiscardChangesSheet`, and put `gestureEnabled` on
 * the screen's options so the iOS edge swipe cannot leave a dirty form.
 */
export function useDiscardGuard(dirty: boolean, { blocked = false, onBlockedBack }: DiscardGuardOptions = {}) {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    if (dirty) setOpen(true);
    else router.back();
  }, [dirty]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (open) setOpen(false);
        else if (blocked) onBlockedBack?.();
        else close();
        return true;
      });
      return () => sub.remove();
    }, [close, open, blocked, onBlockedBack]),
  );

  return {
    close,
    /** False while the form has unsaved changes: the iOS edge-swipe back would skip the Discard changes sheet. */
    gestureEnabled: !dirty,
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
