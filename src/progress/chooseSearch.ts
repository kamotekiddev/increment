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

/**
 * `name` lowercased one character at a time, with where each folded code unit came from. Some letters change length
 * when lowercased ("İ" becomes two code units), so offsets found in the folded text are mapped back to the original.
 */
function fold(name: string): { text: string; from: number[]; to: number[] } {
  let text = "";
  const from: number[] = [];
  const to: number[] = [];
  let at = 0;
  for (const char of name) {
    const lower = char.toLowerCase();
    for (let k = 0; k < lower.length; k++) {
      from.push(at);
      to.push(at + char.length);
    }
    text += lower;
    at += char.length;
  }
  return { text, from, to };
}

/** The flat search list: names containing the query (any case), trained first, each group keeping the list's order. */
export function searchRows(list: readonly ChooseExercise[], query: string): ChooseExercise[] {
  const q = fold(query.trim()).text;
  const matches = q === "" ? [...list] : list.filter((e) => fold(e.name).text.includes(q));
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
  const q = fold(query.trim()).text;
  if (q === "") return [{ text: name, match: false }];
  const { text: lower, from, to } = fold(name);
  const out: Segment[] = [];
  let at = 0;
  for (let i = lower.indexOf(q); i !== -1; i = lower.indexOf(q, i + q.length)) {
    const start = from[i];
    const end = to[i + q.length - 1];
    if (start > at) out.push({ text: name.slice(at, start), match: false });
    out.push({ text: name.slice(start, end), match: true });
    at = end;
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
