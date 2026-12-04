import { EmptyToday } from "./EmptyToday";

/** Today when Routines exist but none has days set: points the lifter to the Routines tab. */
export function NoDaysCard({ onPlan }: { onPlan: () => void }) {
  return (
    <EmptyToday title="No training days set" body="Pick the days you train and Today will plan your week." action="Plan your week" onAction={onPlan} />
  );
}
