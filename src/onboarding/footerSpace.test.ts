import { footerPadding } from "./footerSpace";

describe("footerPadding", () => {
  it("keeps the designed space when the footer is the normal size", () => {
    expect(footerPadding(130, 34, 34, 72, 12)).toBe(164);
  });
  it("grows with a taller footer so the last row clears the buttons", () => {
    expect(footerPadding(130, 34, 34, 220, 12)).toBe(266);
  });
  it("treats a footer not measured yet as the designed space", () => {
    expect(footerPadding(130, 0, 24, 0, 12)).toBe(130);
  });
});
