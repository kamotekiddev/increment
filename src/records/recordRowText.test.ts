import { emptyRecordRows, recordRowLabel, recordRows, recordsSummary, thousands, valueParts } from "./recordRowText";
import type { ExerciseRecords } from "./recordsQueries";

// The module formats dates through History's helpers, which import the app's database.
jest.mock("@/db/client", () => ({ db: {} }));

const weighted = (over: Partial<Extract<ExerciseRecords, { loadType: "weighted" }>> = {}): ExerciseRecords => ({
  loadType: "weighted",
  heaviestSet: { text: "62.5 × 8", date: "2026-11-12" },
  estimatedOneRepMax: { value: 79, date: "2026-11-12" },
  mostVolume: { value: 1440, date: "2026-11-04" },
  ...over,
});

describe("recordRows", () => {
  it("writes weighted records with their unit, the weekday date and the New flag", () => {
    expect(recordRows(weighted(), "kg", ["Heaviest set", "1-rep max"])).toEqual([
      { name: "Heaviest set", label: "Heaviest set", value: "62.5 kg × 8", dateLabel: "Thu, 12 Nov", isNew: true },
      { name: "1-rep max", label: "Estimated 1-rep max", value: "79 kg", dateLabel: "Thu, 12 Nov", isNew: true },
      { name: "Most volume", label: "Most volume", value: "1,440 kg", dateLabel: "Wed, 4 Nov", isNew: false },
    ]);
  });

  it("keeps the approximate sign and the unit on a set from the other unit", () => {
    const rows = recordRows(weighted({ heaviestSet: { text: "≈61.2 × 5", date: "2026-11-12" } }), "kg", []);
    expect(rows[0].value).toBe("≈61.2 kg × 5");
  });

  it("leaves an empty 1-rep max as a dash row that is never New", () => {
    const rows = recordRows(weighted({ estimatedOneRepMax: null }), "lb", ["1-rep max"]);
    expect(rows[1]).toEqual({ name: "1-rep max", label: "Estimated 1-rep max", value: null, dateLabel: null, isNew: false });
  });

  it("writes bodyweight records in reps", () => {
    const rows = recordRows(
      { loadType: "bodyweight", mostRepsInSet: { value: 10, date: "2026-11-12" }, mostRepsInWorkout: { value: 1, date: "2026-11-12" } },
      "kg",
      ["Most reps in a set"],
    );
    expect(rows.map((r) => [r.value, r.isNew])).toEqual([["10 reps", true], ["1 rep", false]]);
  });

  it("has empty rows per load type", () => {
    expect(emptyRecordRows("bodyweight").map((r) => r.label)).toEqual(["Most reps in a set", "Most reps in a workout"]);
    expect(emptyRecordRows("weighted").every((r) => r.value === null && !r.isNew)).toBe(true);
  });
});

describe("recordRowLabel", () => {
  it("ends with ', new record' only for a new one", () => {
    const [heaviest, , volume] = recordRows(weighted(), "kg", ["Heaviest set"]);
    expect(recordRowLabel(heaviest)).toBe("Heaviest set, 62.5 kg × 8, Thu, 12 Nov, new record");
    expect(recordRowLabel(volume)).toBe("Most volume, 1,440 kg, Wed, 4 Nov");
  });

  it("says none yet for an empty row", () => {
    expect(recordRowLabel(emptyRecordRows("weighted")[0])).toBe("Heaviest set, none yet");
  });
});

describe("recordsSummary", () => {
  it("counts valued rows and New tags together", () => {
    const rows = [...recordRows(weighted({ estimatedOneRepMax: null }), "kg", ["Heaviest set", "1-rep max"]), ...emptyRecordRows("bodyweight")];
    expect(recordsSummary(rows)).toEqual({ text: "2 records · 1 new", recordCount: 2, newCount: 1 });
  });

  it("drops the new part when none, and says 1 record in the singular", () => {
    expect(recordsSummary(recordRows(weighted(), "kg", [])).text).toBe("3 records");
    expect(recordsSummary([recordRows(weighted(), "kg", [])[0]]).text).toBe("1 record");
  });
});

describe("thousands", () => {
  it("adds commas", () => expect(thousands(1920)).toBe("1,920"));
});

describe("valueParts", () => {
  it("marks the unit of a weighted set and keeps the reps", () => {
    expect(valueParts("62.5 kg × 8")).toEqual([
      { text: "62.5", unit: false },
      { text: " kg", unit: true },
      { text: " × 8", unit: false },
    ]);
  });
  it("marks the unit of a lone weight or a rep count", () => {
    expect(valueParts("79 kg")).toEqual([{ text: "79", unit: false }, { text: " kg", unit: true }]);
    expect(valueParts("10 reps")).toEqual([{ text: "10", unit: false }, { text: " reps", unit: true }]);
  });
});
