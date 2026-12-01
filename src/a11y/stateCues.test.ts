import { dayPickerCue, setCheckCue, setNumberCue, stripTickCue } from "./stateCues";

describe("setCheckCue", () => {
  it("a done set is a solid accent circle with a white tick", () => {
    expect(setCheckCue(true)).toEqual({ fill: "accent", tick: "onAccent", ring: false });
  });
  it("a set not done is a ring with a faint tick, no fill", () => {
    expect(setCheckCue(false)).toEqual({ fill: "none", tick: "faint", ring: true });
  });
});

describe("setNumberCue", () => {
  it("marks only the current set with a bold underlined number", () => {
    expect(setNumberCue(true)).toEqual({ bold: true, underline: true });
    expect(setNumberCue(false)).toEqual({ bold: false, underline: false });
  });
});

describe("dayPickerCue", () => {
  it("a selected day gets an underline as well as the fill", () => {
    expect(dayPickerCue(true)).toEqual({ underline: true });
    expect(dayPickerCue(false)).toEqual({ underline: false });
  });
});

describe("stripTickCue", () => {
  it("shows a tick on a done day, in white on today's filled day and accent otherwise", () => {
    expect(stripTickCue({ done: true, filled: true })).toBe("onAccent");
    expect(stripTickCue({ done: true, filled: false })).toBe("accent");
  });
  it("shows none on a day not done", () => {
    expect(stripTickCue({ done: false, filled: true })).toBeNull();
  });
});
