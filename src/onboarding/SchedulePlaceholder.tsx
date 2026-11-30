import { QuestionShell } from "./QuestionParts";

/**
 * Temporary: stands in for Schedule (`OnbSchedule`, question 3 of 5) so Experience's Continue has somewhere to go. Ticket 03
 * replaces the body with the day-count grid and week picker. Its Continue opens `/equipment`, which ticket 04 adds.
 */
export function SchedulePlaceholder() {
  return <QuestionShell step="schedule" title="How many days a week?" lead="Coming soon." />;
}
