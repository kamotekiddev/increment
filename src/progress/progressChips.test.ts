import type { PickerExercise } from "./progressQueries";
import { MAX_CHIPS, historyRowText, progressChips, splitChange } from "./progressChips";

const ex = (exerciseId: number, lastDoneLabel: string | null): PickerExercise => ({
  exerciseId,
  name: `Exercise ${exerciseId}`,
  equipment: "barbell",
  lastDoneLabel,
});
const ids = (chips: { exerciseId: number }[]) => chips.map((c) => c.exerciseId);

describe("progressChips", () => {
  it("shows at most 5 chips, most recently trained first (the list's order)", () => {
    const list = [1, 2, 3, 4, 5, 6, 7].map((id) => ex(id, "Thu, 12 Nov"));
    const chips = progressChips(list, 1);
    expect(MAX_CHIPS).toBe(5);
    expect(ids(chips)).toEqual([1, 2, 3, 4, 5]);
    expect(chips[0].selected).toBe(true);
    expect(chips[1].selected).toBe(false);
  });

  it("appends the selected exercise when it is outside the 5", () => {
    const list = [1, 2, 3, 4, 5, 6, 7].map((id) => ex(id, "Thu, 12 Nov"));
    const chips = progressChips(list, 7);
    expect(ids(chips)).toEqual([1, 2, 3, 4, 5, 7]);
    expect(chips.filter((c) => c.selected).map((c) => c.exerciseId)).toEqual([7]);
  });

  it("with workouts, leaves never-trained routine exercises out", () => {
    const list = [ex(1, "Thu, 12 Nov"), ex(2, "Wed, 11 Nov"), ex(3, null), ex(4, null)];
    expect(ids(progressChips(list, 1))).toEqual([1, 2]);
  });

  it("with no workouts, takes the first 5 from the routines", () => {
    const list = [1, 2, 3, 4, 5, 6].map((id) => ex(id, null));
    expect(ids(progressChips(list, 1))).toEqual([1, 2, 3, 4, 5]);
  });

  it("appends a selected routine exercise outside the 5 when nothing is trained", () => {
    const list = [1, 2, 3, 4, 5, 6].map((id) => ex(id, null));
    expect(ids(progressChips(list, 6))).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("is empty for an empty list and no selection", () => {
    expect(progressChips([], null)).toEqual([]);
  });
});

describe("historyRowText", () => {
  it("names the last workout date", () => {
    expect(historyRowText("Thu, 12 Nov")).toBe("Last workout Thu, 12 Nov");
  });
  it("says no workouts yet without one", () => {
    expect(historyRowText(null)).toBe("No workouts yet");
  });
});

describe("splitChange", () => {
  it("peels the arrow off an up or down line", () => {
    expect(splitChange("↑ 2.5 kg since 29 Oct")).toEqual({ arrow: "up", text: "2.5 kg since 29 Oct" });
    expect(splitChange("↓ 2 reps since 29 Oct")).toEqual({ arrow: "down", text: "2 reps since 29 Oct" });
  });
  it("leaves other lines alone", () => {
    expect(splitChange("Same as 29 Oct")).toEqual({ arrow: null, text: "Same as 29 Oct" });
    expect(splitChange("First workout")).toEqual({ arrow: null, text: "First workout" });
  });
});
