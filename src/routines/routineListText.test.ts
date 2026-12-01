import { routineCounter, routineCounterParts, routinePreview, routineRowLabel, routineSubtitle } from "./routineListText";

describe("routineSubtitle", () => {
  it("joins days and the exercise count", () => {
    expect(routineSubtitle(0b0001001, 5)).toBe("Mon · Thu · 5 exercises");
  });

  it("uses the singular for one exercise", () => {
    expect(routineSubtitle(0b0000001, 1)).toBe("Mon · 1 exercise");
  });

  it("reads No days and No exercises yet when both are empty", () => {
    expect(routineSubtitle(0, 0)).toBe("No days · No exercises yet");
  });

  it("mixes days with no exercises, and no days with exercises", () => {
    expect(routineSubtitle(0b0000010, 0)).toBe("Tue · No exercises yet");
    expect(routineSubtitle(0, 3)).toBe("No days · 3 exercises");
  });
});

describe("routinePreview", () => {
  it("says there are no exercises yet", () => {
    expect(routinePreview([], 0)).toBe("No exercises yet");
  });

  it("lists up to three names, joining the last with and", () => {
    expect(routinePreview(["Bench"], 1)).toBe("Bench");
    expect(routinePreview(["Bench", "Row"], 2)).toBe("Bench and Row");
    expect(routinePreview(["Bench", "Row", "Curl"], 3)).toBe("Bench, Row and Curl");
  });

  it("counts the rest after three names", () => {
    expect(routinePreview(["Bench", "Row", "Curl"], 5)).toBe("Bench, Row, Curl and 2 more");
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
  it("lists three days with commas and says locked", () => {
    expect(routineRowLabel("Legs", 0b0010101, 4, true)).toBe("Legs, Monday, Wednesday and Friday, 4 exercises, locked, Pro");
  });
});
