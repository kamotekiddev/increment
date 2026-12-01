import { restTimerValue, setFieldLabel, setRowLabel, workoutTimeLabel } from "./a11yLabels";

const base = { number: 2, weightText: "60", unit: "kg", reps: 8, done: false, current: false } as const;

describe("setRowLabel", () => {
  it("reads set, weight with unit, reps", () => {
    expect(setRowLabel(base)).toBe("Set 2, 60 kg, 8 reps");
  });
  it("adds done", () => {
    expect(setRowLabel({ ...base, done: true })).toBe("Set 2, 60 kg, 8 reps, done");
  });
  it("announces the current set", () => {
    expect(setRowLabel({ ...base, current: true })).toBe("Set 2, current, 60 kg, 8 reps");
  });
  it("follows the unit on screen", () => {
    expect(setRowLabel({ ...base, weightText: "135", unit: "lb" })).toBe("Set 2, 135 lb, 8 reps");
  });
  it("uses the singular for one rep", () => {
    expect(setRowLabel({ ...base, reps: 1 })).toBe("Set 2, 60 kg, 1 rep");
  });
  it("leaves out empty fields", () => {
    expect(setRowLabel({ ...base, weightText: "", reps: 0 })).toBe("Set 2");
    expect(setRowLabel({ ...base, weightText: " ", current: true })).toBe("Set 2, current, 8 reps");
  });
  it("leaves out the weight of a bodyweight set", () => {
    expect(setRowLabel({ ...base, weightText: null, done: true })).toBe("Set 2, 8 reps, done");
  });
});

describe("setFieldLabel", () => {
  it("names set, field and the weight unit", () => {
    expect(setFieldLabel(2, "weight", "kg")).toBe("Set 2 weight, kg");
    expect(setFieldLabel(2, "weight", "lb")).toBe("Set 2 weight, lb");
    expect(setFieldLabel(3, "reps")).toBe("Set 3 reps");
  });
});

describe("restTimerValue", () => {
  it("speaks the time left", () => {
    expect(restTimerValue("1:42")).toBe("1 minute 42 seconds left");
    expect(restTimerValue("2:00")).toBe("2 minutes left");
    expect(restTimerValue("0:01")).toBe("1 second left");
    expect(restTimerValue("0:00")).toBe("0 seconds left");
  });
});

describe("workoutTimeLabel", () => {
  it("speaks whole minutes so the label does not change every second", () => {
    expect(workoutTimeLabel("12:04")).toBe("Workout time, 12 minutes");
    expect(workoutTimeLabel("1:00")).toBe("Workout time, 1 minute");
    expect(workoutTimeLabel("0:45")).toBe("Workout time, less than a minute");
    expect(workoutTimeLabel("1:05:09")).toBe("Workout time, 1 hour 5 minutes");
    expect(workoutTimeLabel("2:00:00")).toBe("Workout time, 2 hours");
  });
});
