import { moveHandleLabel, stepIndex } from "./reorderSteps";
import { moveItem } from "./routineDraft";

describe("stepIndex", () => {
  it("moves one place up or down", () => {
    expect(stepIndex(3, 1, "up")).toBe(0);
    expect(stepIndex(3, 1, "down")).toBe(2);
  });

  it("stays put at the ends", () => {
    expect(stepIndex(3, 0, "up")).toBe(0);
    expect(stepIndex(3, 2, "down")).toBe(2);
  });

  it("changes the order of the list without dragging", () => {
    const rows = ["Bench", "Row", "Squat"];
    expect(moveItem(rows, 1, stepIndex(3, 1, "up"))).toEqual(["Row", "Bench", "Squat"]);
    expect(moveItem(rows, 1, stepIndex(3, 1, "down"))).toEqual(["Bench", "Squat", "Row"]);
    expect(moveItem(rows, 0, stepIndex(3, 0, "up"))).toEqual(rows);
  });
});

describe("moveHandleLabel", () => {
  it("reads the exercise, its position and the total", () => {
    expect(moveHandleLabel("Bench press", 1, 4)).toBe("Move Bench press, position 2 of 4");
  });
});
