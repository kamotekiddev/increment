import { dateLabel } from "@/history/historyQueries";
import type { Unit } from "@/units";
import { repsText } from "@/workout/repsText";

import type { ExerciseRecords, RecordName } from "./recordsQueries";

type LoadType = ExerciseRecords["loadType"];

/** One row of a Records list (Progress and All records alike). */
export interface RecordRow {
  /** The record's tag name, the key of the workout's record tags. */
  name: RecordName;
  /** The row title: `Estimated 1-rep max` for the `1-rep max` record. */
  label: string;
  /** `62.5 kg × 8`, `79 kg`, `1,920 kg`, `10 reps`; null when no counted set can give it (shown as a grey dash). */
  value: string | null;
  /** `Thu, 12 Nov`; null with no value. */
  dateLabel: string | null;
  /** The last workout set this record (the New tag after the date). */
  isNew: boolean;
}

/** `1,920`: whole number with thousands commas, without depending on the runtime's Intl data. */
export function thousands(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The rows of each load type: the record's tag name and its row title, declared once. */
const RECORD_ROWS: Record<LoadType, { name: RecordName; label: string }[]> = {
  weighted: [
    { name: "Heaviest set", label: "Heaviest set" },
    { name: "1-rep max", label: "Estimated 1-rep max" },
    { name: "Most volume", label: "Most volume" },
  ],
  bodyweight: [
    { name: "Most reps in a set", label: "Most reps in a set" },
    { name: "Most reps in a workout", label: "Most reps in a workout" },
  ],
};

type RecordValue = { value: string | null; date: string | null };

function rowsOf(loadType: LoadType, values: Partial<Record<RecordName, RecordValue>>, newNames: RecordName[]): RecordRow[] {
  return RECORD_ROWS[loadType].map(({ name, label }) => {
    const { value, date } = values[name] ?? { value: null, date: null };
    return { name, label, value, dateLabel: date === null ? null : dateLabel(date), isNew: value !== null && newNames.includes(name) };
  });
}

/** `62.5 × 8` (or `≈61.2 × 5`) with the unit after the weight: `62.5 kg × 8`. */
function heaviestWithUnit(text: string, unit: Unit): string {
  const [weight, reps] = text.split(" × ");
  return `${weight} ${unit} × ${reps}`;
}

/** The rows of an exercise's Records in `unit`; `newNames` are the Records its last workout set. */
export function recordRows(records: ExerciseRecords, unit: Unit, newNames: RecordName[]): RecordRow[] {
  if (records.loadType === "bodyweight") {
    return rowsOf(
      "bodyweight",
      {
        "Most reps in a set": { value: repsText(records.mostRepsInSet.value), date: records.mostRepsInSet.date },
        "Most reps in a workout": { value: repsText(records.mostRepsInWorkout.value), date: records.mostRepsInWorkout.date },
      },
      newNames,
    );
  }
  const max = records.estimatedOneRepMax;
  return rowsOf(
    "weighted",
    {
      "Heaviest set": { value: heaviestWithUnit(records.heaviestSet.text, unit), date: records.heaviestSet.date },
      "1-rep max": { value: max && `${thousands(max.value)} ${unit}`, date: max?.date ?? null },
      "Most volume": { value: `${thousands(records.mostVolume.value)} ${unit}`, date: records.mostVolume.date },
    },
    newNames,
  );
}

/** The rows of an exercise nothing has been done with: every value empty. */
export function emptyRecordRows(loadType: LoadType): RecordRow[] {
  return rowsOf(loadType, {}, []);
}

/** The spoken form of a row: `Heaviest set, 62.5 kg × 8, Thu, 12 Nov, new record`. */
export function recordRowLabel(row: RecordRow): string {
  if (row.value === null) return `${row.label}, none yet`;
  return [row.label, row.value, row.dateLabel, row.isNew ? "new record" : null].filter(Boolean).join(", ");
}

/** The All records summary from the very rows listed: `14 records · 3 new` (`1 record`, no new part when none). */
export function recordsSummary(rows: RecordRow[]): { text: string; recordCount: number; newCount: number } {
  const recordCount = rows.filter((r) => r.value !== null).length;
  const newCount = rows.filter((r) => r.isNew).length;
  const base = `${recordCount} ${recordCount === 1 ? "record" : "records"}`;
  return { text: newCount > 0 ? `${base} · ${newCount} new` : base, recordCount, newCount };
}

/** Pure: a record value split so its unit can be drawn small and grey: "62.5 kg × 8" -> "62.5", " kg" (unit), " × 8". */
export function valueParts(value: string): { text: string; unit: boolean }[] {
  return value
    .split(/( (?:kg|lb|reps?))/)
    .filter((text) => text !== "")
    .map((text) => ({ text, unit: /^ (?:kg|lb|reps?)$/.test(text) }));
}
