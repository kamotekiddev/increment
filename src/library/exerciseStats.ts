import type { ExerciseRecords } from "@/records/recordsQueries";

/** One figure under the name on Exercise detail. `unit` is shown small after the value. */
export interface DetailStat {
  label: string;
  value: string;
  unit?: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `YYYY-MM-DD` to a UTC day number, so a difference of two is whole days with no daylight saving in it. */
function dayNumber(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Pure: "Today", "Yesterday", the weekday within the last week ("Mon"), then the date ("12 Nov"). */
export function lastDoneLabel(date: string, today: string): string {
  const days = dayNumber(today) - dayNumber(date);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  const [y, m, d] = date.split("-").map(Number);
  if (days < 7) return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${d} ${MONTHS[m - 1]}`;
}

/**
 * Pure: the stats row of Exercise detail from the exercise's Records and the date of its last finished Workout.
 * No history gives no stats (the row is hidden). A weighted exercise shows its Best set and Est. max (left out when
 * every set is above 12 reps); a bodyweight one shows its Best reps. Last done closes the row.
 */
export function detailStats(records: ExerciseRecords | null, lastDate: string | null, today: string, unit: string): DetailStat[] {
  if (!records || !lastDate) return [];
  const last: DetailStat = { label: "Last done", value: lastDoneLabel(lastDate, today) };
  if (records.loadType === "bodyweight") return [{ label: "Best reps", value: String(records.mostRepsInSet.value) }, last];
  const stats: DetailStat[] = [{ label: "Best set", value: records.heaviestSet.text }];
  if (records.estimatedOneRepMax) stats.push({ label: "Est. max", value: String(records.estimatedOneRepMax.value), unit });
  stats.push(last);
  return stats;
}
