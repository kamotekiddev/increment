import type { PastExercise } from "./historyInputs";
import { lastTopKg } from "./lastColumn";

const set = (idx: number, weight: number, weightUnit: "kg" | "lb", done = true, isWarmup = false) => ({ idx, weight, weightUnit, reps: 8, done, isWarmup });
const past = (sets: PastExercise["sets"]): PastExercise => ({
  startedAt: 0,
  date: "",
  targetWeightKg: null,
  targetReps: null,
  progressAccepted: false,
  isDeload: false,
  sets,
});

describe("lastTopKg", () => {
  it("is the heaviest done working set, in kg", () => {
    expect(lastTopKg(past([set(0, 60, "kg"), set(1, 62.5, "kg"), set(2, 100, "kg", false), set(3, 120, "kg", true, true)]))).toBe(62.5);
  });
  it("converts pounds", () => {
    expect(lastTopKg(past([set(0, 100, "lb")]))).toBeCloseTo(45.359, 2);
  });
  it("is null with no done set or no history", () => {
    expect(lastTopKg(null)).toBeNull();
    expect(lastTopKg(past([set(0, 60, "kg", false)]))).toBeNull();
  });
});
