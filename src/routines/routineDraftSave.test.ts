import { eq } from "drizzle-orm";

import { createTestDb } from "../../test-support/testDb";
import { exercises, routineExercises, routines } from "@/db/schema";
import { defaultRule } from "@/engine";

import { addToDraft, draftFromSaved, emptyDraft, removeFromDraft, renameDraft, reorderDraft, toggleDraftDay, updateInDraft } from "./routineDraft";
import { writeDraft } from "./routineDraftSave";

const setup = { sets: 3, repMin: 8, repMax: 12, restS: 90 };
const rule = defaultRule("weighted");

function seed() {
  const db = createTestDb();
  const [bench, row, curl] = db
    .insert(exercises)
    .values([
      { name: "Bench", equipment: "barbell", loadType: "weighted" },
      { name: "Row", equipment: "barbell", loadType: "weighted" },
      { name: "Curl", equipment: "dumbbell", loadType: "weighted" },
    ])
    .returning()
    .all();
  const pick = (e: typeof bench) => ({ exerciseId: e.id, name: e.name, muscles: [], equipment: e.equipment ?? "", loadType: e.loadType });
  return { db, bench, row, curl, pick };
}

function load(db: ReturnType<typeof createTestDb>, id: number) {
  const rows = db.select().from(routineExercises).where(eq(routineExercises.routineId, id)).orderBy(routineExercises.position).all();
  const routine = db.select().from(routines).where(eq(routines.id, id)).get()!;
  return { routine, rows };
}

describe("writeDraft", () => {
  it("creates a routine with its exercises in order", () => {
    const { db, bench, row, pick } = seed();
    let d = renameDraft(toggleDraftDay(emptyDraft(), 0), "Push");
    d = addToDraft(d, pick(bench), setup, {}, rule);
    d = addToDraft(d, pick(row), { ...setup, sets: 5 }, { stepKg: 1 }, rule);
    const id = writeDraft(db, d);
    const { routine, rows } = load(db, id);
    expect(routine).toMatchObject({ name: "Push", days: 1, position: 0 });
    expect(rows.map((r) => [r.exerciseId, r.position, r.sets, r.stepKg])).toEqual([
      [bench.id, 0, 3, null],
      [row.id, 1, 5, 1],
    ]);
  });

  it("updates, removes, adds and reorders in one go", () => {
    const { db, bench, row, curl, pick } = seed();
    let d = addToDraft(addToDraft(renameDraft(emptyDraft(), "Push"), pick(bench), setup, {}, rule), pick(row), setup, {}, rule);
    const id = writeDraft(db, d);
    const saved = load(db, id);
    d = draftFromSaved(saved.routine, saved.rows.map((r) => ({ ...r, id: r.id, name: "", muscles: [], equipment: "", loadType: "weighted" as const })));
    d = renameDraft(d, "Pull");
    d = removeFromDraft(d, d.exercises[0].key);
    d = addToDraft(d, pick(curl), setup, {}, rule);
    d = updateInDraft(d, d.exercises[0].key, { ...setup, restS: 120 });
    d = reorderDraft(d, [d.exercises[1].key, d.exercises[0].key]);
    writeDraft(db, d);
    const after = load(db, id);
    expect(after.routine.name).toBe("Pull");
    expect(after.rows.map((r) => [r.exerciseId, r.position, r.restS])).toEqual([
      [curl.id, 0, 90],
      [row.id, 1, 120],
    ]);
  });

  it("lets an exercise be removed and added back (unique index)", () => {
    const { db, bench, pick } = seed();
    let d = addToDraft(renameDraft(emptyDraft(), "Push"), pick(bench), setup, {}, rule);
    const id = writeDraft(db, d);
    const saved = load(db, id);
    d = draftFromSaved(saved.routine, saved.rows.map((r) => ({ ...r, name: "", muscles: [], equipment: "", loadType: "weighted" as const })));
    d = removeFromDraft(d, d.exercises[0].key);
    d = addToDraft(d, pick(bench), { ...setup, sets: 4 }, {}, rule);
    writeDraft(db, d);
    expect(load(db, id).rows.map((r) => [r.exerciseId, r.sets])).toEqual([[bench.id, 4]]);
  });

  it("clears every exercise when the draft has none", () => {
    const { db, bench, pick } = seed();
    let d = addToDraft(renameDraft(emptyDraft(), "Push"), pick(bench), setup, {}, rule);
    const id = writeDraft(db, d);
    const saved = load(db, id);
    d = draftFromSaved(saved.routine, []);
    writeDraft(db, d);
    expect(load(db, id).rows).toEqual([]);
  });
});
