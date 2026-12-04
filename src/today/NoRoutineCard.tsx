import { EmptyToday } from "./EmptyToday";

/** The empty Today: invites the lifter to build the first Routine. */
export function NoRoutineCard({ onCreate }: { onCreate: () => void }) {
  return <EmptyToday title="No routine yet" body="Build your own in a minute." action="Create a routine" icon="add" onAction={onCreate} />;
}
