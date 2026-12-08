import { defaultRule } from "@/engine";
import {
  addToDraft,
  draftFromSaved,
  emptyDraft,
  removeFromDraft,
  renameDraft,
  reorderDraft,
  toggleDraftDay,
  type PickedExercise,
  type SavedExercise,
} from "@/routines/routineDraft";

import { isDirty } from "./isDirty";

const setup = { sets: 3, repMin: 8, repMax: 12, restS: 90 };
const rule = defaultRule("weighted");
const bench: PickedExercise = { exerciseId: 1, name: "Bench", muscles: ["Chest"], equipment: "barbell", loadType: "weighted" };
const saved = (id: number, exerciseId: number) =>
  ({
    id,
    exerciseId,
    name: `Ex ${exerciseId}`,
    muscles: ["Chest"],
    equipment: "barbell",
    loadType: "weighted",
    rule,
    ...setup,
  }) as SavedExercise;

describe("isDirty, Edit routine", () => {
  const load = () => draftFromSaved({ id: 7, name: "Push day", days: 5 }, [saved(1, 1), saved(2, 2)]);
  const start = load();

  it("is clean when nothing changed", () => {
    expect(isDirty(load(), start)).toBe(false);
  });
  it("is dirty after a rename", () => {
    expect(isDirty(renameDraft(start, "Push day B"), start)).toBe(true);
  });
  it("is clean again when the name is typed back", () => {
    expect(isDirty(renameDraft(renameDraft(start, "x"), "Push day"), start)).toBe(false);
  });
  it("is dirty after a day is toggled", () => {
    expect(isDirty(toggleDraftDay(start, 3), start)).toBe(true);
  });
  it("is dirty after an exercise is removed", () => {
    expect(isDirty(removeFromDraft(start, "s1"), start)).toBe(true);
  });
  it("is dirty after the order changes", () => {
    expect(isDirty(reorderDraft(start, ["s2", "s1"]), start)).toBe(true);
  });
});

describe("isDirty, New routine", () => {
  it("is clean when empty", () => {
    expect(isDirty(emptyDraft(), emptyDraft())).toBe(false);
  });
  it("is dirty once named", () => {
    expect(isDirty(renameDraft(emptyDraft(), "Legs"), emptyDraft())).toBe(true);
  });
  it("is dirty once an exercise is added", () => {
    expect(isDirty(addToDraft(emptyDraft(), bench, setup, {}, rule), emptyDraft())).toBe(true);
  });
});
