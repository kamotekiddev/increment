import { useRef, useState } from "react";
import { View } from "react-native";

import { BottomSheet, Button, PromptHeader } from "@/components";
import { haptic } from "@/haptics";
import { radius, spacing, useColors } from "@/theme";

import { TimeWheel } from "./TimeWheel";

export interface ReminderTimeSheetProps {
  visible: boolean;
  /** The saved time in minutes after midnight, shown when the sheet opens. */
  minutes: number;
  /** Save: the picked time. Cancel and swipe-down only call `onDismiss`. */
  onSave: (minutes: number) => void;
  onDismiss: () => void;
}

/** The Reminder time sheet: an hour, minute and AM / PM wheel (the same on iOS and Android), Save and Cancel. Nothing is written until Save. */
export function ReminderTimeSheet({ visible, minutes, onSave, onDismiss }: ReminderTimeSheetProps) {
  const colors = useColors();
  // What the lifter picked since the sheet opened; null until they move the picker, so it opens on the saved time.
  const [picked, setPicked] = useState<number | null>(null);
  const draft = picked ?? minutes;
  // The minutes of the last tick (or the saved time), so a tick fires only when the spinner lands on a new time.
  const lastTick = useRef<number | null>(null);
  const reset = () => {
    setPicked(null);
    lastTick.current = null;
  };
  const close = () => {
    reset();
    onDismiss();
  };

  return (
    <BottomSheet visible={visible} onDismiss={close}>
      <PromptHeader title="Reminder time" body="The same time on every training day." />
      <View style={{ backgroundColor: colors.card, borderRadius: radius.panel, marginTop: spacing.sm, overflow: "hidden" }}>
        <TimeWheel
          minutes={draft}
          onChange={(next) => {
            if (next !== (lastTick.current ?? minutes)) haptic("choiceChanged");
            lastTick.current = next;
            setPicked(next);
          }}
        />
      </View>
      <Button label="Save" large onPress={() => {
          reset();
          onSave(draft);
        }} />
      <Button label="Cancel" variant="text" stretch onPress={close} />
    </BottomSheet>
  );
}
