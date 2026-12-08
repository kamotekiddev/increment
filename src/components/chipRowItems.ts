/** Pure rules for the shared chip row and the search clear button. */

export interface ChipItem {
  key: string;
  label: string;
  selected: boolean;
}

/** A chip given by identity and text, for options whose labels can repeat (two exercises with one name). */
export interface ChipOption<T extends string = string> {
  key: T;
  label: string;
}

export const ALL_KEY = "__all";

/**
 * The chips in order: an optional "All" first (selected when no option is active), then each option. A plain string is
 * its own key and label; a `{ key, label }` option is selected by its key, so equal labels stay separate chips.
 */
export function chipRowItems(options: readonly (string | ChipOption)[], active: string | null, withAll: boolean): ChipItem[] {
  const items: ChipItem[] = options.map((o) => {
    const { key, label } = typeof o === "string" ? { key: o, label: o } : o;
    return { key, label, selected: key === active };
  });
  return withAll ? [{ key: ALL_KEY, label: "All", selected: active === null }, ...items] : items;
}

/** The search clear (✕) button shows whenever the field has text. */
export function clearButtonVisible(query: string): boolean {
  return query.length > 0;
}
