/** Second cues for state that colour alone would carry (shape, weight, a tick). Pure, so they can be tested. */

/** The set done check: done is a solid accent circle with a white tick; not done is a ring with a faint tick. */
export function setCheckCue(done: boolean) {
  return done
    ? ({ fill: "accent", tick: "onAccent", ring: false } as const)
    : ({ fill: "none", tick: "faint", ring: true } as const);
}

/** The Current set's number is bold and underlined, besides the accent border on its row. */
export function setNumberCue(current: boolean) {
  return { bold: current, underline: current };
}

/** A selected day's label is underlined, besides the accent fill. */
export function dayPickerCue(selected: boolean) {
  return { underline: selected };
}

/** The week strip's tick for a finished day: white on today's filled cell, accent on the tint. Null when not done. */
export function stripTickCue({ done, filled }: { done: boolean; filled: boolean }) {
  if (!done) return null;
  return filled ? ("onAccent" as const) : ("accent" as const);
}
