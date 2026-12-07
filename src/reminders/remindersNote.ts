/** Pure: the sentence under the Reminders card from `remindersDaysNote` ("Mon, Tue, Thu", "Every day" or null). */
export function remindersNote(days: string | null): string {
  if (days === null) return "No training days yet. Set days on a Routine.";
  const when = days === "Every day" ? "every day" : `on ${days.replace(/, ([^,]*)$/, " and $1")}`;
  return `Rings ${when}, the days set on your Routines.`;
}
