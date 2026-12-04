import type { ExerciseRecords } from "@/records/recordsQueries";

import { detailStats, lastDoneLabel } from "./exerciseStats";

const weighted = (oneRepMax: number | null): ExerciseRecords => ({
  loadType: "weighted",
  heaviestSet: { text: "62.5 × 8", date: "2026-11-30" },
  estimatedOneRepMax: oneRepMax === null ? null : { value: oneRepMax, date: "2026-11-30" },
  mostVolume: { value: 1500, date: "2026-11-30" },
});

describe("lastDoneLabel", () => {
  // 2026-12-04 is a Friday.
  it("names today and yesterday", () => {
    expect(lastDoneLabel("2026-12-04", "2026-12-04")).toBe("Today");
    expect(lastDoneLabel("2026-12-03", "2026-12-04")).toBe("Yesterday");
  });
  it("names the weekday within the last week", () => {
    expect(lastDoneLabel("2026-11-30", "2026-12-04")).toBe("Mon");
    expect(lastDoneLabel("2026-11-28", "2026-12-04")).toBe("Sat");
  });
  it("gives the date from a week on", () => {
    expect(lastDoneLabel("2026-11-27", "2026-12-04")).toBe("27 Nov");
    expect(lastDoneLabel("2026-01-05", "2026-12-04")).toBe("5 Jan");
  });
});

describe("detailStats", () => {
  it("is empty with no history", () => {
    expect(detailStats(null, null, "2026-12-04", "kg")).toEqual([]);
  });
  it("shows Best set, Est. max and Last done for a weighted exercise", () => {
    expect(detailStats(weighted(79), "2026-11-30", "2026-12-04", "kg")).toEqual([
      { label: "Best set", value: "62.5 × 8" },
      { label: "Est. max", value: "79", unit: "kg" },
      { label: "Last done", value: "Mon" },
    ]);
  });
  it("leaves out Est. max when none is credited", () => {
    expect(detailStats(weighted(null), "2026-11-30", "2026-12-04", "kg").map((s) => s.label)).toEqual(["Best set", "Last done"]);
  });
  it("shows Best reps for a bodyweight exercise", () => {
    const records: ExerciseRecords = { loadType: "bodyweight", mostRepsInSet: { value: 12, date: "x" }, mostRepsInWorkout: { value: 30, date: "x" } };
    expect(detailStats(records, "2026-12-04", "2026-12-04", "kg")).toEqual([
      { label: "Best reps", value: "12" },
      { label: "Last done", value: "Today" },
    ]);
  });
});
