/** Pure rules of the Choose exercise sheet: its two sections, the flat search, highlights and copy. */

export interface ChooseExercise {
  exerciseId: number;
  name: string;
  /** The last finished workout's top set and date; null while the lifter never trained it. */
  trained: { topSet: string; date: string } | null;
}

/** The two sections shown while the search is empty. */
export function chooseSections(list: readonly ChooseExercise[]): { trained: ChooseExercise[]; untrained: ChooseExercise[] } {
  return { trained: list.filter((e) => e.trained), untrained: list.filter((e) => !e.trained) };
}

/** The flat search list: names containing the query (any case), trained first, each group keeping the list's order. */
export function searchRows(list: readonly ChooseExercise[], query: string): ChooseExercise[] {
  const q = query.trim().toLowerCase();
  const matches = q === "" ? [...list] : list.filter((e) => e.name.toLowerCase().includes(q));
  const { trained, untrained } = chooseSections(matches);
  return [...trained, ...untrained];
}

/** "4 results · trained first". */
export function statusLine(count: number): string {
  return `${count} ${count === 1 ? "result" : "results"} · trained first`;
}

/** The line under a name: "{last top set} · {date}" or "Not trained yet". */
export function rowDetail(e: ChooseExercise): string {
  return e.trained ? `${e.trained.topSet} · ${e.trained.date}` : "Not trained yet";
}

export interface Segment {
  text: string;
  match: boolean;
}

/** Splits a name into plain and matched parts (every case-insensitive occurrence of the query); text keeps its own case. */
export function highlightSegments(name: string, query: string): Segment[] {
  const q = query.trim().toLowerCase();
  if (q === "") return [{ text: name, match: false }];
  const lower = name.toLowerCase();
  const out: Segment[] = [];
  let at = 0;
  for (let i = lower.indexOf(q); i !== -1; i = lower.indexOf(q, at)) {
    if (i > at) out.push({ text: name.slice(at, i), match: false });
    out.push({ text: name.slice(i, i + q.length), match: true });
    at = i + q.length;
  }
  if (at < name.length) out.push({ text: name.slice(at), match: false });
  return out.length > 0 ? out : [{ text: name, match: false }];
}

/** The no-match card's title and body. */
export function noResultsText(query: string): { title: string; body: string } {
  return {
    title: `No exercise called “${query.trim()}”`,
    body: "Progress shows exercises from your Library. Check the spelling, or add it as your own exercise.",
  };
}

/** "Create “Landmine press”": the typed name with its first letter capitalised. */
export function createLabel(query: string): string {
  const q = query.trim();
  return `Create “${q.charAt(0).toUpperCase()}${q.slice(1)}”`;
}
