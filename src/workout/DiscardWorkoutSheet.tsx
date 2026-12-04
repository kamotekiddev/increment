import { SheetButton, SheetLink, TrainSheet } from "./TrainSheet";
import { discardWorkoutText } from "./workoutPromptText";

export interface DiscardWorkoutSheetProps {
  visible: boolean;
  routineName: string | null;
  onConfirm: () => void;
  onDismiss: () => void;
}

/** The live workout's ⋯ opens this confirmation at once (there is no menu step). */
export function DiscardWorkoutSheet({ visible, routineName, onConfirm, onDismiss }: DiscardWorkoutSheetProps) {
  const text = discardWorkoutText(routineName);
  return (
    <TrainSheet visible={visible} onDismiss={onDismiss} title={text.title} body={text.body}>
      <SheetButton label="Discard" danger onPress={onConfirm} />
      <SheetLink label="Keep training" onPress={onDismiss} />
    </TrainSheet>
  );
}
