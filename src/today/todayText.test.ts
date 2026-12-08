import { deckDots, deckDotsLabel, restCardParts, restCardText, dateLine, deckPositionLabel, exerciseCountText, heroCardLabel, previewHeaderLabel, previewRowLabel, previewTitle, screenTitle, stripLabel, weekBarLabel, weekBarSegments } from "./todayText";
import type { StripDay } from "./todayState";

const day = (over: Partial<StripDay>): StripDay => ({
  label: "Mon",
  date: 0,
  dayNumber: 9,
  isToday: false,
  planned: false,
  done: false,
  ...over,
});

describe("dateLine", () => {
  it("writes weekday, day and month in local time", () => {
    expect(dateLine(new Date(2026, 10, 12, 9).getTime())).toBe("Thursday, 12 Nov");
    expect(dateLine(new Date(2026, 10, 14, 23, 59).getTime())).toBe("Saturday, 14 Nov");
    expect(dateLine(new Date(2026, 0, 1, 0, 0).getTime())).toBe("Thursday, 1 Jan");
  });

  it("rolls over at local midnight", () => {
    expect(dateLine(new Date(2026, 10, 14, 24, 0).getTime())).toBe("Sunday, 15 Nov");
  });
});

describe("screenTitle", () => {
  it("is Rest day only on a rest day", () => {
    expect(screenTitle("rest")).toBe("Rest day");
    expect(screenTitle("cards")).toBe("Today");
    expect(screenTitle("noRoutines")).toBe("Today");
    expect(screenTitle("noDays")).toBe("Today");
  });
});

describe("restCardText", () => {
  it("is the progress readout", () => {
    expect(restCardText(3, 3)).toBe("3 of 3 workouts done this week");
    expect(restCardText(3, 0)).toBe("0 of 3 workouts done this week");
    expect(restCardText(1, 1)).toBe("1 of 1 workout done this week");
  });
  it("drops the plan when more was done than planned", () => {
    expect(restCardText(2, 3)).toBe("3 workouts done this week");
    expect(restCardText(0, 1)).toBe("1 workout done this week");
  });
});

describe("stripLabel", () => {
  const thu = new Date(2026, 10, 12).getTime();
  it("names the full weekday, number and state", () => {
    expect(stripLabel(day({ label: "Thu", date: thu, dayNumber: 12, isToday: true, planned: true }))).toBe("Thursday 12, today, workout planned");
    expect(stripLabel(day({ label: "Thu", date: thu, dayNumber: 12, done: true }))).toBe("Thursday 12, workout done");
    expect(stripLabel(day({ label: "Thu", date: thu, dayNumber: 12 }))).toBe("Thursday 12");
    expect(stripLabel(day({ label: "Thu", date: thu, dayNumber: 12, isToday: true }))).toBe("Thursday 12, today");
    expect(stripLabel(day({ label: "Thu", date: thu, dayNumber: 12, isToday: true, planned: true, done: true }))).toBe("Thursday 12, today, workout done");
  });
});

describe("deckDots", () => {
  it("is hidden for one routine or none", () => {
    expect(deckDots(1, 0)).toEqual([]);
    expect(deckDots(0, 0)).toEqual([]);
  });
  it("marks the current dot", () => {
    expect(deckDots(3, 1)).toEqual([{ current: false }, { current: true }, { current: false }]);
  });
  it("clamps the index", () => {
    expect(deckDots(2, 5)).toEqual([{ current: false }, { current: true }]);
  });
  it("is read as a phrase", () => expect(deckDotsLabel(2, 3)).toBe("Routine 2 of 3 today, swipe for the next"));
});

describe("deck preview header", () => {
  it("names the routine", () => expect(previewTitle("Push")).toBe("In this workout: Push"));
  it("counts exercises", () => {
    expect(exerciseCountText(5)).toBe("5 exercises");
    expect(exerciseCountText(1)).toBe("1 exercise");
    expect(exerciseCountText(0)).toBe("0 exercises");
  });
});


describe("deck and preview labels", () => {
  it("reads the position with the name", () => {
    expect(deckPositionLabel(2, 3, "Pull")).toBe("Routine 2 of 3, Pull");
  });
  it("reads a card: position, name, count, status", () => {
    expect(heroCardLabel({ name: "Push", exerciseCount: 5, status: "start" }, { position: 1, total: 3 })).toBe("Routine 1 of 3, Push, 5 exercises, today");
    expect(heroCardLabel({ name: "Push", exerciseCount: 1, status: "done" })).toBe("Push, 1 exercise, finished");
    expect(heroCardLabel({ name: "Push", exerciseCount: 0, status: "inProgress" })).toBe("Push, 0 exercises, in progress");
  });
  it("merges a preview row and a header row", () => {
    expect(previewRowLabel("Bench press", "65 kg")).toBe("Bench press, 65 kg");
    expect(previewRowLabel("Bench press", "")).toBe("Bench press");
    expect(previewHeaderLabel("Today: Push", "5 exercises")).toBe("Today: Push, 5 exercises");
  });
});

describe("weekBarSegments", () => {
  it("fills one segment per workout done", () => expect(weekBarSegments(3, 2)).toEqual({ total: 3, filled: 2 }));
  it("never fills more than planned", () => expect(weekBarSegments(3, 5)).toEqual({ total: 3, filled: 3 }));
  it("has no segments when nothing is planned", () => expect(weekBarSegments(0, 2)).toEqual({ total: 0, filled: 0 }));
  it("is read as a phrase", () => {
    expect(weekBarLabel(3, 3)).toBe("3 of 3 workouts done");
    expect(weekBarLabel(1, 0)).toBe("0 of 1 workout done");
  });
});

describe("restCardParts", () => {
  it("splits the count from the words, joining back to restCardText", () => {
    for (const [planned, done] of [[3, 3], [3, 0], [1, 1], [2, 3], [0, 1]] as const) {
      const { strong, rest } = restCardParts(planned, done);
      expect(`${strong} ${rest}`).toBe(restCardText(planned, done));
    }
    expect(restCardParts(3, 2).strong).toBe("2 of 3");
  });
});
