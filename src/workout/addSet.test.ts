import { addSetRow } from "./addSet";
import { applyEdit } from "./applyEdit";
import { finishCheck } from "./finishCheck";
import { liveNav } from "./liveNav";
import type { SetRow } from "./types";

const row = (over: Partial<SetRow> = {}): SetRow => ({ weight: 60, unit: "kg", reps: 8, done: false, edited: false, ...over });

describe("addSetRow", () => {
  it("appends a row copying the previous set's weight, unit and reps, not done and not edited", () => {
    const next = addSetRow([row(), row({ weight: 62.5, reps: 7, done: true, edited: true })]);
    expect(next).toHaveLength(3);
    expect(next[2]).toEqual({ weight: 62.5, unit: "kg", reps: 7, done: false, edited: false });
  });

  it("copies a blank weight as blank and keeps the unit", () => {
    expect(addSetRow([row({ weight: null, unit: "lb", reps: 10 })])[1]).toEqual({ weight: null, unit: "lb", reps: 10, done: false, edited: false });
  });

  it("leaves the existing rows and the input untouched", () => {
    const rows = [row()];
    const next = addSetRow(rows);
    expect(rows).toHaveLength(1);
    expect(next[0]).toBe(rows[0]);
  });

  it("copies the last working set when the previous row is a warm-up, without making the new row a warm-up", () => {
    const next = addSetRow([row({ weight: 100, reps: 5 }), row({ weight: 40, reps: 10, isWarmup: true })]);
    expect(next[2]).toEqual({ weight: 100, unit: "kg", reps: 5, done: false, edited: false });
  });

  it("falls back to the previous row when every row is a warm-up", () => {
    const next = addSetRow([row({ weight: 20, reps: 12, isWarmup: true }), row({ weight: 40, reps: 10, isWarmup: true })]);
    expect(next[2]).toEqual({ weight: 40, unit: "kg", reps: 10, done: false, edited: false });
  });

  it("adds nothing when there is no previous set", () => {
    expect(addSetRow([])).toEqual([]);
  });

  it("follows an edit of a row above, like any untouched open row", () => {
    const next = applyEdit(addSetRow([row(), row()]), 0, { weight: 65, unit: "kg" });
    expect(next[2].weight).toBe(65);
  });
});

describe("counts with an added set", () => {
  const rows = addSetRow([row({ done: true }), row({ done: true }), row({ done: true })]);

  it("counts it in 'x of y sets' and keeps the segment open", () => {
    const nav = liveNav({ exercises: [{ name: "Bench", rows, targetLine: null }], current: 0 });
    expect(nav.setsText).toBe("3 of 4 sets");
    expect(nav.segments).toEqual(["current"]);
  });

  it("counts it as an unchecked set at Finish", () => {
    expect(finishCheck([rows]).uncheckedSets).toBe(1);
  });
});
