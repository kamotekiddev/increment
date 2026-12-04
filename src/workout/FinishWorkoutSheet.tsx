import type { FinishPrompt } from "./workoutPromptText";
import { SheetButton, SheetLink, TrainSheet } from "./TrainSheet";

export interface FinishWorkoutSheetProps {
  /** The prompt to show, or null when the sheet is closed. */
  prompt: FinishPrompt | null;
  onConfirm: () => void;
  onDismiss: () => void;
}

/** The Finish prompt (unchecked sets, skipped exercises, all sets done) or, with no sets done, the Discard offer. */
export function FinishWorkoutSheet({ prompt, onConfirm, onDismiss }: FinishWorkoutSheetProps) {
  return (
    <TrainSheet visible={prompt !== null} onDismiss={onDismiss} title={prompt?.title ?? ""} body={prompt?.body ?? ""}>
      {prompt ? (
        <>
          <SheetButton label={prompt.confirm} danger={prompt.kind === "discard"} onPress={onConfirm} />
          <SheetLink label={prompt.cancel} onPress={onDismiss} />
        </>
      ) : null}
    </TrainSheet>
  );
}
