/** The no-days note is a line, then a link to the Routines tab (as on the canvas). */
export const NO_DAYS_TEXT = "No training days yet, so nothing will ring.";
export const NO_DAYS_LINK = "Set days on a Routine";

/** Pure: the sentence under the Reminders card from `remindersDaysNote` ("Mon, Tue, Thu", "Every day" or null). */
export function remindersNote(days: string | null): string {
  if (days === null) return `${NO_DAYS_TEXT} ${NO_DAYS_LINK}`;
  const when = days === "Every day" ? "every day" : `on ${days.replace(/, ([^,]*)$/, " and $1")}`;
  return `Rings ${when}, the days set on your Routines.`;
}
