import { blend, contrastRatio } from "./contrast";
import { darkColors, lightColors, opacity, type Colors } from "./tokens";

type Token = keyof Colors;

describe("contrastRatio", () => {
  it("is 21 for black on white and 1 for a colour on itself", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#157A3B", "#157A3B")).toBeCloseTo(1, 5);
  });

  it("does not depend on which colour is the text", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
  });

  it("matches the known 4.54 of #767676 on white", () => {
    expect(contrastRatio("#767676", "#FFFFFF")).toBeCloseTo(4.54, 2);
  });
});

/** Every text colour with every background it sits on in the components. Floor 4.5:1. */
const TEXT_PAIRS: Record<string, Token[]> = {
  ink: ["bg", "card", "sunk", "accentTint", "dangerTint"],
  inkSoft: ["bg", "card", "sunk", "accentTint"],
  inkMuted: ["bg", "card", "sunk", "accentTint"],
  accent: ["bg", "card", "sunk", "accentTint"],
  danger: ["bg", "card", "sunk", "dangerTint"],
  onAccent: ["accent"],
  onDanger: ["dangerFill"],
};

/** Icons and glyphs (no words) and the large text: a 3:1 floor. */
const NON_TEXT_PAIRS: Record<string, Token[]> = {
  iconFaint: ["bg", "card", "sunk"],
  inkMuted: ["bg", "card", "sunk", "accentTint"],
  warn: ["bg", "card", "sunk"],
  danger: ["bg", "card", "dangerTint"],
  accent: ["bg", "card", "accentTint"],
};

/*
 * Left out on purpose (decorative, no text on them at rest):
 * - accentLayer1 / accentLayer2: the bars of the Exercise detail hero. No text sits on them.
 *   White on layer 1 is about 2.8:1, so no text may be added there.
 * - lineStrong, line, accentTintLine: dashed outlines, dots and dividers (not information).
 * - The disabled "Checking…" label on the Paywall uses iconFaint (3.7:1); disabled text is exempt.
 */

const rows = (pairs: Record<string, Token[]>) =>
  Object.entries(pairs).flatMap(([fg, bgs]) => bgs.map((bg) => [fg, bg] as const));

const palettes: [string, Colors][] = [
  ["light", lightColors],
  ["dark", darkColors],
];

describe.each(palettes)("%s palette contrast", (_name, palette) => {
  it.each(rows(TEXT_PAIRS))("text %s on %s is at least 4.5:1", (fg, bg) => {
    expect(contrastRatio(palette[fg as Token], palette[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it("soft white text on the accent (onAccentSoft opacity) is at least 4.5:1", () => {
    const soft = blend(palette.onAccent, palette.accent, opacity.onAccentSoft);
    expect(contrastRatio(soft, palette.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(rows(NON_TEXT_PAIRS))("icon or large-text %s on %s is at least 3:1", (fg, bg) => {
    expect(contrastRatio(palette[fg as Token], palette[bg])).toBeGreaterThanOrEqual(3);
  });
});
