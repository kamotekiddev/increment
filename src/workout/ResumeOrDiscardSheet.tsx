import { SheetButton, SheetLink, TrainSheet } from "./TrainSheet";
import { resumePromptText } from "./workoutPromptText";

export interface ResumeOrDiscardSheetProps {
  visible: boolean;
  /** The routine of the workout in progress; null when it has none. */
  runningName: string | null;
  startingName: string;
  onResume: () => void;
  onDiscardAndStart: () => void;
  onDismiss: () => void;
}

/** Shown when Start finds a workout already in progress: Resume it, or Discard it and start the new one. Tapping outside closes it. */
export function ResumeOrDiscardSheet({ visible, runningName, startingName, onResume, onDiscardAndStart, onDismiss }: ResumeOrDiscardSheetProps) {
  const text = resumePromptText(runningName, startingName);
  return (
    <TrainSheet visible={visible} onDismiss={onDismiss} title={text.title} body={text.body}>
      <SheetButton label={text.resume} onPress={onResume} />
      <SheetLink label={text.discard} accessibilityLabel={text.discardLabel} danger onPress={onDiscardAndStart} />
    </TrainSheet>
  );
}
