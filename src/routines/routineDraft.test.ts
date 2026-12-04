import { defaultRule } from "@/engine";

import {
  addToDraft,
  draftFromSaved,
  emptyDraft,
  hasExercise,
  moveItem,
  removeFromDraft,
  renameDraft,
  reorderDraft,
  toggleDraftDay,
  updateInDraft,
  type PickedExercise,
} from "./routineDraft";

const bench: PickedExercise = { exerciseId: 1, name: "Bench", muscles: ["Chest"], equipment: "barbell", loadType: "weighted" };
const row: PickedExercise = { exerciseId: 2, name: "Row", muscles: ["Back"], equipment: "barbell", loadType: "weighted" };
const setup = { sets: 3, repMin: 8, repMax: 12, restS: 90 };
const rule = defaultRule("weighted");

function two() {
  let d = addToDraft(emptyDraft(), bench, setup, {}, rule);
  d = addToDraft(d, row, setup, {}, rule);
  return d;
}

describe("routine draft", () => {
  it("starts empty with no routine id", () => {
    expect(emptyDraft()).toEqual({ routineId: null, name: "", days: 0, exercises: [] });
  });

  it("is built from saved rows, keyed by their row id", () => {
    const d = draftFromSaved({ id: 7, name: "Push", days: 1 }, [{ id: 12, ...bench, ...setup, stepKg: 1, stepLb: null, rule }]);
    expect(d.routineId).toBe(7);
    expect(d.exercises[0]).toMatchObject({ key: "s12", savedId: 12, exerciseId: 1, stepKg: 1 });
  });

  it("renames and toggles days", () => {
    const d = toggleDraftDay(renameDraft(emptyDraft(), "Push"), 0);
    expect(d.name).toBe("Push");
    expect(d.days).toBe(1);
    expect(toggleDraftDay(d, 0).days).toBe(0);
  });

  it("adds at the end with new rows unsaved, and never twice", () => {
    const d = two();
    expect(d.exercises.map((e) => e.exerciseId)).toEqual([1, 2]);
    expect(d.exercises.every((e) => e.savedId === null)).toBe(true);
    expect(new Set(d.exercises.map((e) => e.key)).size).toBe(2);
    expect(addToDraft(d, bench, setup, {}, rule)).toBe(d);
    expect(hasExercise(d, 1)).toBe(true);
  });

  it("keeps only the Jump that was saved", () => {
    const d = addToDraft(emptyDraft(), bench, setup, { stepKg: 1 }, rule);
    expect(d.exercises[0]).toMatchObject({ stepKg: 1, stepLb: null });
  });

  it("removes by key", () => {
    const d = two();
    expect(removeFromDraft(d, d.exercises[0].key).exercises.map((e) => e.exerciseId)).toEqual([2]);
  });

  it("updates one row: setup, the Jump set and the rule", () => {
    const d = two();
    const other = { ...rule, step: "reps" } as typeof rule;
    const next = updateInDraft(d, d.exercises[1].key, { sets: 5, repMin: 5, repMax: 5, restS: 180 }, { stepLb: 10 }, other);
    expect(next.exercises[0]).toEqual(d.exercises[0]);
    expect(next.exercises[1]).toMatchObject({ sets: 5, restS: 180, stepLb: 10, stepKg: null, rule: other });
    expect(updateInDraft(d, d.exercises[1].key, setup).exercises[1].rule).toBe(rule);
  });

  it("reorders by keys", () => {
    const d = two();
    const [a, b] = d.exercises.map((e) => e.key);
    expect(reorderDraft(d, [b, a]).exercises.map((e) => e.key)).toEqual([b, a]);
    expect(reorderDraft(d, [b]).exercises.map((e) => e.key)).toEqual([b, a]);
  });

  it("moves an item", () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem([1, 2, 3], 2, 0)).toEqual([3, 1, 2]);
    expect(moveItem([1, 2, 3], 1, 5)).toEqual([1, 2, 3]);
  });
});
