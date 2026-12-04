import { pickerSections } from "./pickerGroups";

const ex = (id: number, name: string, muscles: string[]) => ({ id, name, muscles });
const all = [
  ex(1, "Triceps pushdown", ["triceps"]),
  ex(2, "Cable fly", ["chest"]),
  ex(3, "Bench press", ["chest", "triceps"]),
  ex(4, "Overhead press", ["shoulders"]),
  ex(5, "Mystery", ["unknown"]),
];

describe("pickerSections", () => {
  it("groups by main muscle group in the design order, A-Z inside, Other last", () => {
    const s = pickerSections(all, "");
    expect(s.map((x) => x.title)).toEqual(["Chest", "Shoulders", "Arms", "Other"]);
    expect(s[0].items.map((e) => e.name)).toEqual(["Bench press", "Cable fly"]);
  });
  it("keeps only exercises whose name has every search word, and drops empty groups", () => {
    const s = pickerSections(all, "press");
    expect(s.map((x) => x.title)).toEqual(["Chest", "Shoulders"]);
    expect(s.flatMap((x) => x.items.map((e) => e.name))).toEqual(["Bench press", "Overhead press"]);
  });
  it("is empty when nothing matches", () => {
    expect(pickerSections(all, "zzz")).toEqual([]);
  });
});
