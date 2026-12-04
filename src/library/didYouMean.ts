import type { ExerciseSummary } from "./filterExercises";

/** How many suggestions the no-match screen offers. */
export const MAX_SUGGESTIONS = 3;

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** Pure: Levenshtein distance, stopping early once it passes `limit` (returns limit + 1). */
export function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, row[j]);
    }
    if (best > limit) return limit + 1;
    previous = row;
  }
  return Math.min(previous[b.length], limit + 1);
}

/** How many typos a search word of this length may have: none under 4 letters, one under 7, then two. */
function tolerance(length: number): number {
  return length >= 7 ? 2 : length >= 4 ? 1 : 0;
}

/** The distance of a search word to a name word, as itself or as that word's start; null when too far. */
function wordDistance(query: string, nameWord: string): number | null {
  const limit = tolerance(query.length);
  const whole = editDistance(query, nameWord, limit);
  const start = editDistance(query, nameWord.slice(0, query.length), limit);
  const best = Math.min(whole, start);
  return best <= limit ? best : null;
}

/**
 * Pure: up to three exercises close to what was searched, for the no-match screen. Every search word must be near
 * a word of the name (a start of it, or a typo or two away), or the letters run together must sit inside the
 * name ("benchpress"). Nearest first, then A-Z. Nothing is returned when nothing is close, or the search is empty.
 */
export function didYouMean<T extends ExerciseSummary>(exercises: readonly T[], search: string, limit = MAX_SUGGESTIONS): T[] {
  const queryWords = words(search);
  if (queryWords.length === 0) return [];
  const compactQuery = queryWords.join("");
  const scored: { exercise: T; score: number }[] = [];
  for (const exercise of exercises) {
    const nameWords = words(exercise.name);
    let score = 0;
    let all = true;
    for (const query of queryWords) {
      let best: number | null = null;
      for (const nameWord of nameWords) {
        const distance = wordDistance(query, nameWord);
        if (distance !== null && (best === null || distance < best)) best = distance;
      }
      if (best === null) {
        all = false;
        break;
      }
      score += best;
    }
    if (!all) {
      if (compactQuery.length >= 5 && nameWords.join("").includes(compactQuery)) {
        score = 1;
        all = true;
      } else continue;
    }
    scored.push({ exercise, score });
  }
  return scored
    .sort((a, b) => a.score - b.score || a.exercise.name.localeCompare(b.exercise.name))
    .slice(0, limit)
    .map((s) => s.exercise);
}
