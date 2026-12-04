import { checkDraftSave } from "./draftSaveCheck";

const three = [
  { id: 1, name: "Push" },
  { id: 2, name: "Pull" },
  { id: 3, name: "Legs" },
];

describe("checkDraftSave", () => {
  it("passes a new routine with a valid name, trimmed", () => {
    expect(checkDraftSave({ routineId: null, name: "  Arms " }, three.slice(0, 2), false, null)).toEqual({ ok: true, name: "Arms" });
  });
  it("refuses a new routine past the free limit, but not with Pro", () => {
    expect(checkDraftSave({ routineId: null, name: "Arms" }, three, false, null)).toEqual({ ok: false, reason: "limit" });
    expect(checkDraftSave({ routineId: null, name: "Arms" }, three, true, null)).toEqual({ ok: true, name: "Arms" });
  });
  it("refuses an empty, long or duplicate name, but lets a routine keep its own", () => {
    expect(checkDraftSave({ routineId: null, name: " " }, [], true, null)).toEqual({ ok: false, reason: "name", name: "empty" });
    expect(checkDraftSave({ routineId: null, name: "push" }, three.slice(0, 1), true, null)).toEqual({ ok: false, reason: "name", name: "duplicate" });
    expect(checkDraftSave({ routineId: 1, name: "push" }, three, true, null)).toEqual({ ok: true, name: "push" });
  });
  it("refuses an edit while its workout is in progress, not another routine's", () => {
    expect(checkDraftSave({ routineId: 1, name: "Push" }, three, true, { routineId: 1 })).toEqual({ ok: false, reason: "workout" });
    expect(checkDraftSave({ routineId: 1, name: "Push" }, three, true, { routineId: 2 })).toEqual({ ok: true, name: "Push" });
  });
  it("refuses an edit of a Locked routine", () => {
    const four = [...three, { id: 4, name: "Arms" }];
    expect(checkDraftSave({ routineId: 4, name: "Arms" }, four, false, null)).toEqual({ ok: false, reason: "locked" });
    expect(checkDraftSave({ routineId: 4, name: "Arms" }, four, true, null)).toEqual({ ok: true, name: "Arms" });
  });
});
