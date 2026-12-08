/**
 * True when a form's current values differ from the values it started with (deep, by value). Used by every editing screen
 * to decide whether closing needs the Discard changes sheet. Works on plain data: objects, arrays and primitives.
 */
export function isDirty<T>(current: T, start: T): boolean {
  return !same(current, start);
}

function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}
