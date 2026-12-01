/**
 * Room to keep under a scroll view's content for a pinned footer: the screen's designed space (which fits the footer at
 * the normal text size), or the footer's measured height plus its bottom offset and a small gap when large text or an
 * error line has made the footer taller. Never less than the designed space, so the normal text size is unchanged.
 */
export function footerPadding(designed: number, bottomInset: number, footerOffset: number, measured: number, gap: number): number {
  return Math.max(designed + bottomInset, measured + footerOffset + gap);
}
