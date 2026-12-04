import {
  exerciseCardLabel,
  goUpLabel,
  nextTimeLabel,
  offerPositionLabel,
  stayLabel,
  summarySubline,
  summaryStatLabel,
  workoutCompleteLabel,
} from "./offerLabels";

const t = (weightKg: number, reps: number) => ({ weightKg, reps });

describe("Offer labels", () => {
  it("Go up and Stay name the weight in kg", () => {
    expect(goUpLabel(t(62.5, 8), "kg")).toBe("Go up to 62.5 kg");
    expect(stayLabel(t(60, 8), "kg")).toBe("Stay at 60 kg");
  });

  it("Go up and Stay name the weight in lb", () => {
    expect(goUpLabel(t(62.5, 8), "lb")).toBe("Go up to 137.79 lb");
    expect(stayLabel(t(60, 8), "lb")).toBe("Stay at 132.28 lb");
  });

  it("a bodyweight Offer names the reps", () => {
    expect(goUpLabel(t(0, 9), "kg")).toBe("Go up to 9 reps");
    expect(stayLabel(t(0, 8), "kg")).toBe("Stay at 8 reps");
  });

  it("says the Offer's position", () => {
    expect(offerPositionLabel(0, 3)).toBe("Offer 1 of 3");
    expect(offerPositionLabel(2, 3)).toBe("Offer 3 of 3");
  });

  it("reads Next time as one from-to sentence", () => {
    expect(nextTimeLabel(t(60, 8), t(62.5, 8), "kg")).toBe("Next time, 60 kg × 8, going up to 62.5 kg × 8");
  });
});

describe("Summary labels", () => {
  it("reads a stat label first", () => {
    expect(summaryStatLabel("Duration", "12", "minutes")).toBe("Duration, 12 minutes");
    expect(summaryStatLabel("Sets", "20")).toBe("Sets, 20");
    expect(summaryStatLabel("Volume", "1250.5", "kg")).toBe("Volume, 1250.5 kg");
  });

  it("uses the singular for one minute", () => {
    expect(summaryStatLabel("Duration", "1", "minutes")).toBe("Duration, 1 minute");
  });

  it("joins Workout complete to the title", () => {
    expect(workoutCompleteLabel("Push day")).toBe("Workout complete, Push day");
  });

  it("reads a card as name, outcome, records, line, next Target", () => {
    expect(
      exerciseCardLabel({
        name: "Bench press",
        outcomeText: "Clean",
        records: ["Heaviest set", "Most volume"],
        line: "2 more at 60 kg × 8 to earn 62.5 kg × 8.",
        nextText: "60 kg × 8",
      }),
    ).toBe("Bench press. Clean. Records: Heaviest set, Most volume. 2 more at 60 kg × 8 to earn 62.5 kg × 8. Next time, 60 kg × 8.");
  });

  it("skips Records when there are none and says so when no Target", () => {
    expect(exerciseCardLabel({ name: "Squat", outcomeText: "Held", records: [], line: "Held.", nextText: null })).toBe(
      "Squat. Held. Held. Next time, no Target yet.",
    );
  });
});

describe("summarySubline", () => {
  it("puts the outcome word before a line that does not start with it", () => {
    expect(summarySubline("Clean", "2 more at 60 kg × 8 to earn 62.5 kg × 8.")).toBe("Clean · 2 more at 60 kg × 8 to earn 62.5 kg × 8.");
  });
  it("leaves a line that already starts with the word alone", () => {
    expect(summarySubline("Held", "Held: short of the Target but inside the rep range.")).toBe("Held: short of the Target but inside the rep range.");
    expect(summarySubline("Deload", "Deload workout. It does not count toward your Streak.")).toBe("Deload workout. It does not count toward your Streak.");
  });
});
