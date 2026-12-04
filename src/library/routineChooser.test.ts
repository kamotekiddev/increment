import { chooserLabel, chooserNote, chooserRows } from "./routineChooser";

const routines = [
  { id: 1, name: "Push day A", days: 0b0001001, exerciseCount: 4 },
  { id: 2, name: "Pull day B", days: 0, exerciseCount: 1 },
  { id: 3, name: "Legs", days: 0, exerciseCount: 3 },
  { id: 4, name: "Arms", days: 0, exerciseCount: 2 },
];

describe("chooserRows", () => {
  const rows = chooserRows(routines, { lockedIds: new Set([4]), containing: new Set([2, 4]), workoutRoutineId: 3 });

  it("marks what each routine can do", () => {
    expect(rows.map((r) => r.state)).toEqual(["open", "added", "workout", "locked"]);
  });
  it("reads days and the exercise count", () => {
    expect(rows[0].detail).toBe("Mon · Thu · 4 exercises");
    expect(rows[1].detail).toBe("No days · 1 exercise");
  });
  it("puts locked before added", () => {
    expect(rows[3].state).toBe("locked");
  });
});

describe("chooserNote and chooserLabel", () => {
  it("is empty for an open routine", () => {
    expect(chooserNote("open")).toBe("");
  });
  it("speaks the name, detail and note", () => {
    expect(chooserLabel({ id: 2, name: "Pull day B", detail: "No days · 1 exercise", state: "added" })).toBe("Pull day B, No days · 1 exercise, Added");
  });
});
