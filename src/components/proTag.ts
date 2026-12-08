/** Pure rules for the Pro tag. The Pro decision itself is read once, by the caller, from the store (ADR 0004). */

/** A free lifter sees the grey Pro tag on a Pro-only action; a Pro lifter sees none. */
export function proTagVisible(isPro: boolean): boolean {
  return !isPro;
}

/** The host's accessibility label: free lifters hear ", a Pro feature" before they tap. */
export function proActionLabel(label: string, isPro: boolean): string {
  return proTagVisible(isPro) ? `${label}, a Pro feature` : label;
}
