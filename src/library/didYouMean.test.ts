import { didYouMean, editDistance } from "./didYouMean";

const ex = (id: number, name: string) => ({ id, name, muscles: [] as string[] });
const LIBRARY = [
  ex(1, "Barbell bench press"),
  ex(2, "Overhead press"),
  ex(3, "Push press"),
  ex(4, "Arnold press"),
  ex(5, "Leg press"),
  ex(6, "Barbell row"),
];
const names = (search: string) => didYouMean(LIBRARY, search).map((e) => e.name);

describe("editDistance", () => {
  it("counts single edits", () => {
    expect(editDistance("press", "pres", 2)).toBe(1);
    expect(editDistance("press", "prss", 2)).toBe(1);
    expect(editDistance("press", "press", 2)).toBe(0);
  });
  it("stops at limit + 1", () => {
    expect(editDistance("abcdef", "uvwxyz", 1)).toBe(2);
  });
});

describe("didYouMean", () => {
  it("returns nothing for an empty search", () => {
    expect(names("  ")).toEqual([]);
  });
  it("finds a name from run-together words", () => {
    expect(names("benchpress")).toEqual(["Barbell bench press"]);
  });
  it("forgives a typo in a word", () => {
    expect(names("bnch press")).toEqual(["Barbell bench press"]);
    expect(names("bench pres")).toEqual(["Barbell bench press"]);
    expect(names("barbel row")).toEqual(["Barbell row"]);
  });
  it("lists nearest first, then A-Z, at most three", () => {
    expect(names("pres")).toEqual(["Arnold press", "Barbell bench press", "Leg press"]);
  });
  it("offers nothing when nothing is close", () => {
    expect(names("landmine")).toEqual([]);
  });
  it("needs every word to be close", () => {
    expect(names("barbell squat")).toEqual([]);
  });
});
