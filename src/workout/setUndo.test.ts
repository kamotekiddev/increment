import { liveNav } from "./liveNav";
import { setDone } from "./markDone";
import { onSetToggled, type RestExercise, type RestTimer } from "./restTimer";
import type { SetRow } from "./types";

const row = (weight: number | null, done = false, reps = 8): SetRow => ({ weight, unit: "kg", reps, done, edited: true });
const NOW = 1_000_000;

const rest = (name: string, rows: SetRow[], restSeconds = 90): RestExercise => ({ name, restSeconds, bodyweight: false, rows });
const nav = (exs: RestExercise[], current: number) =>
  liveNav({ exercises: exs.map((e) => ({ name: e.name, rows: e.rows, targetLine: "60 kg × 8" })), current });

describe("undoing a set's check", () => {
  it("returns the set to not done and keeps its weight, reps and edited flag", () => {
    const before = [row(62.5, true, 6), row(60)];
    const after = setDone(before, 0, false, "weighted");
    expect(after[0]).toEqual({ weight: 62.5, unit: "kg", reps: 6, done: false, edited: true });
    expect(after[1]).toBe(before[1]);
  });

  it("stops the rest that tick started", () => {
    const ticked = [rest("Bench", [row(60, true), row(60)]), rest("Row", [row(50)])];
    const started = onSetToggled({ exercises: ticked, set: { exerciseIndex: 0, setIndex: 0 }, done: true, timer: null, now: NOW });
    if (started.kind !== "start") throw new Error("expected a start");
    const undone = [rest("Bench", setDone(ticked[0].rows, 0, false, "weighted")), ticked[1]];
    const action = onSetToggled({ exercises: undone, set: { exerciseIndex: 0, setIndex: 0 }, done: false, timer: started.timer, now: NOW + 5000 });
    expect(action).toEqual({ kind: "cancel" });
  });

  it("leaves a rest started by another tick running", () => {
    const running: RestTimer = { endsAt: NOW + 60_000, totalMs: 90_000, set: { exerciseIndex: 0, setIndex: 1 } };
    const exs = [rest("Bench", [row(60, true), row(60, true)])];
    const action = onSetToggled({ exercises: exs, set: { exerciseIndex: 0, setIndex: 0 }, done: false, timer: running, now: NOW });
    expect(action).toEqual({ kind: "keep" });
  });

  it("reverts the sets count, Next and Finish when it was the last checked set", () => {
    const done = [rest("Bench", [row(60, true), row(60, true)]), rest("Row", [row(50)])];
    expect(nav(done, 0).next).toMatchObject({ kind: "next", ready: true });
    const undone = [rest("Bench", setDone(done[0].rows, 1, false, "weighted")), done[1]];
    const n = nav(undone, 0);
    expect(n.setsText).toBe("1 of 2 sets");
    expect(n.next).toMatchObject({ kind: "next", ready: false });

    const lastDone = [rest("Bench", [row(60, true)])];
    expect(nav(lastDone, 0).next).toMatchObject({ kind: "finish", ready: true, detail: "Every set logged" });
    const lastUndone = [rest("Bench", setDone(lastDone[0].rows, 0, false, "weighted"))];
    expect(nav(lastUndone, 0).next).toMatchObject({ kind: "finish", ready: false, detail: "1 set not done" });
  });
});
