import { isLargeText } from "./largeText";

describe("isLargeText", () => {
  it("keeps the normal layout at the default and slightly larger sizes", () => {
    expect(isLargeText(1)).toBe(false);
    expect(isLargeText(1.15)).toBe(false);
  });

  it("switches at the large-text scale and above", () => {
    expect(isLargeText(1.3)).toBe(true);
    expect(isLargeText(2)).toBe(true);
  });
});
