/** A choice only ticks when its value changes: a single-choice row that is already selected stays silent, a tick box always flips. */
export function choiceChangesValue(selected: boolean, multiple: boolean): boolean {
  return multiple || !selected;
}
