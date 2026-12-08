import type { StripDay } from "./todayState";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** Full weekday name for `Date.getDay()` (0 = Sunday). */
export function weekdayName(index: number): string {
  return WEEKDAYS[index];
}

/** The date line above the title, in local time: "Thursday, 12 Nov". */
export function dateLine(now: number): string {
  const d = new Date(now);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** The page title: "Rest day" on a rest day, otherwise "Today". */
export function screenTitle(stateKind: string): string {
  return stateKind === "rest" ? "Rest day" : "Today";
}

/** The rest card's progress readout: "3 of 3 workouts done this week" (just the count when more was done than planned). */
export function restCardText(planned: number, done: number): string {
  if (done <= planned) return `${done} of ${planned} ${planned === 1 ? "workout" : "workouts"} done this week`;
  return `${done} ${done === 1 ? "workout" : "workouts"} done this week`;
}

/** The rest card's readout in two parts so the count can be accent: "3 of 3" + "workouts done this week". */
export function restCardParts(planned: number, done: number): { strong: string; rest: string } {
  if (done <= planned) return { strong: `${done} of ${planned}`, rest: `${planned === 1 ? "workout" : "workouts"} done this week` };
  return { strong: String(done), rest: `${done === 1 ? "workout" : "workouts"} done this week` };
}

/** Screen-reader label of a strip cell: "Thursday 12, today, workout planned". */
export function stripLabel(day: StripDay): string {
  const parts = [`${WEEKDAYS[new Date(day.date).getDay()]} ${day.dayNumber}`];
  if (day.isToday) parts.push("today");
  if (day.done) parts.push("workout done");
  else if (day.planned) parts.push("workout planned");
  return parts.join(", ");
}

/** The pagination dots under the deck, one per Routine with the current one marked; none for fewer than two. */
export function deckDots(total: number, index: number): { current: boolean }[] {
  if (total < 2) return [];
  const at = Math.min(Math.max(0, index), total - 1);
  return Array.from({ length: total }, (_, i) => ({ current: i === at }));
}

/** The dots as one phrase: "Routine 2 of 3 today, swipe for the next". */
export function deckDotsLabel(position: number, total: number): string {
  return `Routine ${position} of ${total} today, swipe for the next`;
}

/** "5 exercises", "1 exercise". */
export function exerciseCountText(count: number): string {
  return `${count} ${count === 1 ? "exercise" : "exercises"}`;
}

/** The spoken name of the list under the carousel: "In this workout: Push" (the screen shows "In this workout"). */
export function previewTitle(routineName: string): string {
  return `In this workout: ${routineName}`;
}

/** "Routine 2 of 3, Pull". */
export function deckPositionLabel(position: number, total: number, name: string): string {
  return `Routine ${position} of ${total}, ${name}`;
}

const STATUS_WORD = { start: "today", done: "finished", inProgress: "in progress" } as const;

/** The spoken text of a Today card: the position when in a deck, name, exercise count, status. */
export function heroCardLabel(
  card: { name: string; exerciseCount: number; status: keyof typeof STATUS_WORD },
  deckPosition?: { position: number; total: number },
): string {
  const name = deckPosition ? deckPositionLabel(deckPosition.position, deckPosition.total, card.name) : card.name;
  return `${name}, ${exerciseCountText(card.exerciseCount)}, ${STATUS_WORD[card.status]}`;
}

/** A preview row as one phrase: "Bench press, 65 kg" (just the name when there is no Target yet). */
export function previewRowLabel(name: string, targetText: string): string {
  return targetText ? `${name}, ${targetText}` : name;
}

/** A header row's title and its detail as one phrase: "Today: Push, 5 exercises". */
export function previewHeaderLabel(title: string, detail: string): string {
  return `${title}, ${detail}`;
}

/** The rest-day bar: one segment per planned workout this week, filled for each one done (never more than planned). No segments when none is planned. */
export function weekBarSegments(planned: number, done: number): { total: number; filled: number } {
  const total = Math.max(0, planned);
  return { total, filled: Math.min(Math.max(0, done), total) };
}

/** The rest-day bar as one phrase: "3 of 3 workouts done". */
export function weekBarLabel(total: number, filled: number): string {
  return `${filled} of ${total} ${total === 1 ? "workout" : "workouts"} done`;
}
