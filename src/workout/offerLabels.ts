import type { Unit } from "@/units";
import { loadText, targetText } from "./cardLine";

type Target = { weightKg: number; reps: number };

/** Offer's Go up button: "Go up to 62.5 kg" (or reps, for a bodyweight Target). */
export function goUpLabel(stepped: Target, unit: Unit): string {
  return `Go up to ${loadText(stepped, unit)}`;
}

/** Offer's Stay button: "Stay at 60 kg". */
export function stayLabel(current: Target, unit: Unit): string {
  return `Stay at ${loadText(current, unit)}`;
}

/** The Offer progress bar's one spoken name; `index` is zero-based. */
export function offerPositionLabel(index: number, total: number): string {
  return `Offer ${index + 1} of ${total}`;
}

/** The "Next time" card as one sentence, from the current Target to the stepped one. */
export function nextTimeLabel(current: Target, stepped: Target, unit: Unit): string {
  return `Next time, ${targetText(current, unit)}, going up to ${targetText(stepped, unit)}`;
}

/** A Summary stat read label first: "Duration, 12 minutes". */
export function summaryStatLabel(label: string, value: string, unit?: string): string {
  const spoken = unit === "minutes" && value === "1" ? "minute" : unit;
  return `${label}, ${value}${spoken ? ` ${spoken}` : ""}`;
}

/** The Summary title with its "Workout complete" caption, as one header. */
export function workoutCompleteLabel(title: string): string {
  return `Workout complete, ${title}`;
}

/** A Summary card in reading order: name, outcome, Records, the line, then the next Target. */
export function exerciseCardLabel(card: {
  name: string;
  outcomeText: string;
  records: readonly string[];
  line: string;
  nextText: string | null;
}): string {
  const parts = [card.name, card.outcomeText];
  if (card.records.length > 0) parts.push(`Records: ${card.records.join(", ")}`);
  parts.push(card.line);
  parts.push(`Next time, ${card.nextText ?? "no Target yet"}`);
  return `${parts.map((p) => p.replace(/\.$/, "")).join(". ")}.`;
}

/** A Summary row's second line: the outcome word, then the engine's line ("Clean · 2 more at 60 kg to earn 62.5 kg."). The word is left out when the line already starts with it ("Held: ..."). */
export function summarySubline(outcomeText: string, line: string): string {
  return line.toLowerCase().startsWith(outcomeText.toLowerCase()) ? line : `${outcomeText} · ${line}`;
}
