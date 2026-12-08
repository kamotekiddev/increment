import { routineListState } from "./routineListState";
import { routineCounter, routineCounterParts, routineInfoLine, routineRowLabel, routineRowText, routineTileDays, routineTileExercises, routineTrainsLine } from "./routineListText";

describe("routineRowText", () => {
  const push = { name: "Push day A", days: 0b0001001, exerciseCount: 5 };

  it("reads days and exercise count under the name", () => {
    expect(routineRowText(push, { locked: false, inProgress: false })).toEqual({
      name: "Push day A",
      status: null,
      detail: "Mon, Thu · 5 exercises",
      variant: "normal",
      accessibilityLabel: "Push day A, Monday and Thursday, 5 exercises",
    });
  });

  it("shows In progress first, then the days, for the routine with a workout in progress", () => {
    const row = routineRowText(push, { locked: false, inProgress: true });
    expect(row.variant).toBe("inProgress");
    expect(row.status).toBe("In progress");
    expect(row.detail).toBe("Mon, Thu");
    expect(row.accessibilityLabel).toBe("Push day A, Monday and Thursday, 5 exercises, workout in progress");
  });

  it("marks a Locked routine, whatever else is true of it", () => {
    const row = routineRowText(push, { locked: true, inProgress: true });
    expect(row.variant).toBe("locked");
    expect(row.status).toBeNull();
    expect(row.detail).toBe("Mon, Thu · 5 exercises");
    expect(row.accessibilityLabel).toBe("Push day A, Monday and Thursday, 5 exercises, locked, Pro");
  });

  it("handles no days and no exercises", () => {
    expect(routineRowText({ name: "Empty", days: 0, exerciseCount: 0 }, { locked: false, inProgress: false }).detail).toBe(
      "No days · No exercises yet",
    );
  });

  it("locks exactly one row with 4 routines and no Pro", () => {
    const ids = [1, 2, 3, 4];
    const locked = routineListState(ids, false).lockedIds;
    const rows = ids.map((id) => routineRowText(push, { locked: locked.has(id), inProgress: false }));
    expect(rows.filter((r) => r.variant === "locked")).toHaveLength(1);
  });
});


describe("routineTrainsLine", () => {
  it("speaks the set days in full, Sunday first", () => {
    expect(routineTrainsLine(0b0001001)).toBe("Trains on Monday and Thursday");
    expect(routineTrainsLine(0b1000001)).toBe("Trains on Sunday and Monday");
    expect(routineTrainsLine(0b0000100)).toBe("Trains on Wednesday");
  });
  it("says so when no day is set", () => {
    expect(routineTrainsLine(0)).toBe("No training days");
  });
});

describe("routineInfoLine", () => {
  it("joins the exercise count and the last done date", () => {
    expect(routineInfoLine(5, "Thu, 12 Nov")).toBe("5 exercises · Last done Thu, 12 Nov");
  });
  it("hides Last done when the routine was never done", () => {
    expect(routineInfoLine(5, null)).toBe("5 exercises");
    expect(routineInfoLine(0, null)).toBe("No exercises yet");
  });
});

describe("routineTileDays", () => {
  it("joins the set days with commas, Sunday first", () => {
    expect(routineTileDays(0b0001001)).toBe("Mon, Thu");
    expect(routineTileDays(0b1000001)).toBe("Sun, Mon");
  });
  it("reads No days when none is set", () => {
    expect(routineTileDays(0)).toBe("No days");
  });
});

describe("routineTileExercises", () => {
  it("counts exercises, singular for one, and says when there are none", () => {
    expect(routineTileExercises(5)).toBe("5 exercises");
    expect(routineTileExercises(1)).toBe("1 exercise");
    expect(routineTileExercises(0)).toBe("No exercises yet");
  });
});

describe("routineCounter", () => {
  it("shows used of the free limit", () => {
    expect(routineCounter(1, false)).toBe("1 of 3 free routines used");
    expect(routineCounter(3, false)).toBe("3 of 3 free routines used");
  });

  it.each([
    [0, "0 of 3 free routines used"],
    [1, "1 of 3 free routines used"],
    [2, "2 of 3 free routines used"],
    [3, "3 of 3 free routines used"],
  ])("reads the free counter for %i routines", (count, line) => {
    expect(routineCounter(count, false)).toBe(line);
  });

  it("splits the bold number from the rest", () => {
    expect(routineCounterParts(3, false)).toEqual({ strong: "3 of 3", rest: "free routines used" });
    expect(routineCounterParts(3, true)).toEqual({ strong: "3", rest: "routines" });
  });

  it("shows only the count on Pro", () => {
    expect(routineCounter(1, true)).toBe("1 routine");
    expect(routineCounter(4, true)).toBe("4 routines");
  });
});


describe("routineRowLabel", () => {
  it("reads name, full day names and exercise count", () => {
    expect(routineRowLabel("Push", 0b0001001, 5, false)).toBe("Push, Monday and Thursday, 5 exercises");
  });
  it("handles no days, no exercises and one exercise", () => {
    expect(routineRowLabel("Push", 0, 0, false)).toBe("Push, No days, No exercises yet");
    expect(routineRowLabel("Push", 0b1000000, 1, false)).toBe("Push, Sunday, 1 exercise");
  });
  it("says when its workout is in progress", () => {
    expect(routineRowLabel("Push", 0b0000001, 5, false, true)).toBe("Push, Monday, 5 exercises, workout in progress");
  });
  it("lists three days with commas and says locked", () => {
    expect(routineRowLabel("Legs", 0b0010101, 4, true)).toBe("Legs, Monday, Wednesday and Friday, 4 exercises, locked, Pro");
  });
});
