/** Pure rules for the shared chip row and the search clear button. */

export interface ChipItem {
  key: string;
  label: string;
  selected: boolean;
}

export const ALL_KEY = "__all";

/** The chips in order: an optional "All" first (selected when no option is active), then each option. */
export function chipRowItems(options: readonly string[], active: string | null, withAll: boolean): ChipItem[] {
  const items: ChipItem[] = options.map((o) => ({ key: o, label: o, selected: o === active }));
  return withAll ? [{ key: ALL_KEY, label: "All", selected: active === null }, ...items] : items;
}

/** The search clear (✕) button shows whenever the field has text. */
export function clearButtonVisible(query: string): boolean {
  return query.length > 0;
}
