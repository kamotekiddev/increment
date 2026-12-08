import { proActionLabel, proTagVisible } from "./proTag";

describe("proTagVisible", () => {
  it("shows for a free lifter and hides for a Pro lifter", () => {
    expect(proTagVisible(false)).toBe(true);
    expect(proTagVisible(true)).toBe(false);
  });
});

describe("proActionLabel", () => {
  it("adds ', a Pro feature' for a free lifter", () => {
    expect(proActionLabel("Create exercise", false)).toBe("Create exercise, a Pro feature");
  });

  it("leaves the label alone for a Pro lifter", () => {
    expect(proActionLabel("Create exercise", true)).toBe("Create exercise");
  });
});
