import { historyRowText, monthHeader, pastDetailText, recordCountText, setDescription, setVerdict, workoutCountText } from "./historyText";

describe("month header", () => {
  it("counts the workouts", () => {
    expect(monthHeader("November 2026", 5)).toBe("November 2026 · 5 workouts");
    expect(monthHeader("October 2026", 1)).toBe("October 2026 · 1 workout");
    expect(workoutCountText(0)).toBe("0 workouts");
  });
});

describe("record count", () => {
  it("is null for none, singular for one", () => {
    expect(recordCountText(0)).toBeNull();
    expect(recordCountText(1)).toBe("1 record");
    expect(recordCountText(3)).toBe("3 records");
  });
});

describe("history row", () => {
  const base = { date: "2026-11-12", routineLabel: "Push day A", detail: "5 exercises · 48 min" };
  it("splits the date into weekday over day number and adds the record tag", () => {
    expect(historyRowText({ ...base, records: 3 })).toEqual({
      weekday: "Thu",
      day: "12",
      recordTag: "3 records",
      label: "Thu, 12 Nov, Push day A, 5 exercises · 48 min, 3 records",
    });
  });
  it("has no tag and a shorter spoken row without records", () => {
    expect(historyRowText({ ...base, records: 0 })).toMatchObject({ recordTag: null, label: "Thu, 12 Nov, Push day A, 5 exercises · 48 min" });
  });
});

describe("past workout line", () => {
  it("joins date, duration and exercise count", () => {
    expect(pastDetailText("Thu, 12 Nov", "48 min", 5)).toBe("Thu, 12 Nov · 48 min · 5 exercises");
    expect(pastDetailText("Thu, 12 Nov", "1 h", 1)).toBe("Thu, 12 Nov · 1 h · 1 exercise");
  });
});

describe("set verdict", () => {
  const target = { weightKg: 62.5, reps: 8, loadType: "weighted" as const };
  it("hits at or above the target weight and reps", () => {
    expect(setVerdict({ weightKg: 62.5, reps: 8 }, target)).toBe("hit");
    expect(setVerdict({ weightKg: 65, reps: 9 }, target)).toBe("hit");
  });
  it("is below when either falls short", () => {
    expect(setVerdict({ weightKg: 62.5, reps: 7 }, target)).toBe("below");
    expect(setVerdict({ weightKg: 60, reps: 8 }, target)).toBe("below");
  });
  it("judges bodyweight on reps only and is null without a target", () => {
    expect(setVerdict({ weightKg: 10, reps: 8 }, { weightKg: 0, reps: 8, loadType: "bodyweight" })).toBe("hit");
    expect(setVerdict({ weightKg: 0, reps: 7 }, { weightKg: 0, reps: 8, loadType: "bodyweight" })).toBe("below");
    expect(setVerdict({ weightKg: 60, reps: 8 }, null)).toBeNull();
  });
});

describe("set description", () => {
  it("speaks the set number, the set and the verdict", () => {
    expect(setDescription(3, "62.5 × 7", "below")).toBe("Set 3, 62.5 × 7, below target");
    expect(setDescription(1, "62.5 × 8", "hit")).toBe("Set 1, 62.5 × 8, hit target");
    expect(setDescription(2, "60 × 8", null)).toBe("Set 2, 60 × 8");
  });
});
