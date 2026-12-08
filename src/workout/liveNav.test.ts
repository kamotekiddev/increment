import { finishRoute, liveNav, type NavExercise } from "./liveNav";

const ex = (name: string, done: boolean[], targetLine: string | null = "60 kg × 8"): NavExercise => ({
  name,
  rows: done.map((d) => ({ done: d })),
  targetLine,
});

describe("liveNav header and segments", () => {
  const exercises = [ex("Bench press", [true, true, false]), ex("Row", [false, false]), ex("Curl", [false])];

  it("counts exercises and done sets", () => {
    const nav = liveNav({ exercises, current: 0 });
    expect(nav.exerciseText).toBe("Exercise 1 of 3");
    expect(nav.setsText).toBe("2 of 3 sets");
  });

  it("marks an exercise with every set done, the current one, and the rest", () => {
    const all = [ex("Bench press", [true, true]), ex("Row", [true, false]), ex("Curl", [true]), ex("Fly", [false])];
    expect(liveNav({ exercises: all, current: 1 }).segments).toEqual(["done", "current", "done", "upcoming"]);
    expect(liveNav({ exercises: all, current: 2 }).segments).toEqual(["done", "upcoming", "current", "upcoming"]);
  });

  it("keeps the current exercise current even when all its sets are done", () => {
    expect(liveNav({ exercises: [ex("Curl", [true])], current: 0 }).segments).toEqual(["current"]);
  });

  it("shows the Finish pill for a workout with no exercises", () => {
    expect(liveNav({ exercises: [], current: 0 }).showFinishPill).toBe(true);
  });

  it("disables Previous on the first exercise only", () => {
    expect(liveNav({ exercises, current: 0 }).previousDisabled).toBe(true);
    expect(liveNav({ exercises, current: 1 }).previousDisabled).toBe(false);
  });

  it("shows the Finish pill before the last exercise only", () => {
    expect(liveNav({ exercises, current: 1 }).showFinishPill).toBe(true);
    expect(liveNav({ exercises, current: 2 }).showFinishPill).toBe(false);
  });
});

describe("liveNav Next", () => {
  it("is grey while the current exercise has unchecked sets", () => {
    const nav = liveNav({ exercises: [ex("Bench press", [true, false]), ex("Row", [false])], current: 0 });
    expect(nav.next).toEqual({
      kind: "next",
      ready: false,
      kicker: "Next · 2 of 2",
      name: "Row",
      detail: "60 kg × 8",
      label: "Next exercise, Row, 60 kg × 8",
    });
  });

  it("turns accent once every set is checked", () => {
    const nav = liveNav({ exercises: [ex("Bench press", [true, true]), ex("Row", [false], null)], current: 0 });
    expect(nav.next).toMatchObject({ kind: "next", ready: true, detail: null, label: "Next exercise, Row" });
  });
});

describe("liveNav on the last exercise", () => {
  it("counts the sets not done in the whole workout", () => {
    const nav = liveNav({ exercises: [ex("Bench press", [true, false]), ex("Row", [true, false])], current: 1 });
    expect(nav.next).toEqual({
      kind: "finish",
      ready: false,
      title: "Finish workout",
      detail: "2 sets not done",
      label: "Finish workout, 2 sets not done",
    });
  });

  it("says 1 set in the singular", () => {
    const nav = liveNav({ exercises: [ex("Row", [true, false])], current: 0 });
    expect(nav.next).toMatchObject({ detail: "1 set not done" });
  });

  it("says Every set logged when nothing is left", () => {
    const nav = liveNav({ exercises: [ex("Row", [true, true])], current: 0 });
    expect(nav.next).toMatchObject({ kind: "finish", ready: true, detail: "Every set logged", label: "Finish workout, every set logged" });
  });
});

describe("finishRoute", () => {
  it("opens the sheet when sets are left", () => {
    const route = finishRoute([[{ done: true }, { done: false }]], ["Row"]);
    expect(route.kind).toBe("sheet");
    if (route.kind === "sheet") expect(route.prompt.title).toBe("Finish this workout?");
  });

  it("goes to the summary when everything is logged", () => {
    expect(finishRoute([[{ done: true }], [{ done: true }]], ["A", "B"])).toEqual({ kind: "summary" });
  });

  it("offers Discard when no set is done", () => {
    const route = finishRoute([[{ done: false }]], ["A"]);
    expect(route.kind === "sheet" && route.prompt.kind).toBe("discard");
  });
});

describe("previousLabel", () => {
  const ex = (name: string) => ({ name, rows: [{ done: false }], targetLine: null });
  it("names the previous exercise", () => {
    expect(liveNav({ exercises: [ex("Bench"), ex("Row")], current: 1 }).previousLabel).toBe("Previous exercise: Bench");
  });
  it("is plain on the first exercise", () => {
    expect(liveNav({ exercises: [ex("Bench"), ex("Row")], current: 0 }).previousLabel).toBe("Previous exercise");
  });
});
