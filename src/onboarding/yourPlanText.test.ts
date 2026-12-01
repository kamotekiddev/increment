import { generatePlan } from "./planGenerator";
import { defaultDraft, setExperience, setGoal, setScheduleCount, setUnits, toggleEquipment } from "./questionsDraft";
import { canStartTraining, MUSCLES, yourPlanChips, yourPlanRows, yourPlanSummary } from "./yourPlanText";

describe("Your plan text", () => {
  it("names the split and the days a week", () => {
    expect(yourPlanSummary(setScheduleCount(defaultDraft(), 2))).toBe("An Upper/Lower split, 2 days a week.");
    expect(yourPlanSummary(defaultDraft())).toBe("A Full body A/B split, 3 days a week.");
    expect(yourPlanSummary(setScheduleCount(defaultDraft(), 4))).toBe("An Upper/Lower split, 4 days a week.");
    expect(yourPlanSummary(setScheduleCount(defaultDraft(), 5))).toBe("A Push/Pull/Legs split, 5 days a week.");
    expect(yourPlanSummary(setScheduleCount(defaultDraft(), 6))).toBe("A Push/Pull/Legs split, 6 days a week.");
  });

  it("repeats the answers as chips, the plan's equipment level and the unit last", () => {
    let d = setGoal(defaultDraft(), "build-muscle");
    d = setExperience(d, "some-experience");
    d = setScheduleCount(d, 2);
    d = setUnits(d, "lb");
    expect(yourPlanChips(d)).toEqual(["Build muscle", "Some experience", "2 days", "Full gym", "lb"]);
  });

  it("the Equipment chip names the level the plan used: richest ticked, an empty selection reads Full gym", () => {
    let d = toggleEquipment(toggleEquipment(toggleEquipment(defaultDraft(), "full-gym"), "dumbbells"), "bodyweight");
    expect(yourPlanChips(d)[3]).toBe("Dumbbells only");
    d = toggleEquipment(toggleEquipment(toggleEquipment(d, "dumbbells"), "bodyweight"), "home-barbell");
    expect(yourPlanChips(d)[3]).toBe("Home gym with a barbell");
    d = toggleEquipment(d, "home-barbell");
    expect(d.equipment).toEqual([]);
    expect(yourPlanChips(d)[3]).toBe("Full gym");
  });

  it("builds one row per routine with its days, name, muscles and exercise count", () => {
    const d = setScheduleCount(defaultDraft(), 2);
    expect(yourPlanRows(generatePlan(d))).toEqual([
      { days: "Mon", name: "Upper", subtitle: "Chest, back, shoulders, arms · 4 exercises", label: "Upper, Monday, 4 exercises" },
      { days: "Thu", name: "Lower", subtitle: "Quads, hamstrings, glutes, calves · 4 exercises", label: "Lower, Thursday, 4 exercises" },
    ]);
  });

  it("shows every day of a routine, Sunday first like the Routines tab", () => {
    const d = { ...setExperience(defaultDraft(), "experienced"), days: [1, 3, 5] };
    const rows = yourPlanRows(generatePlan(d));
    expect(rows.map((r) => [r.days, r.name, r.subtitle.split(" · ")[1]])).toEqual([
      ["Tue · Sat", "Full body A", "5 exercises"],
      ["Thu", "Full body B", "5 exercises"],
    ]);
  });

  it("has a muscles line for each of the seven routine types", () => {
    expect(Object.keys(MUSCLES).sort()).toEqual(["Full body A", "Full body B", "Legs", "Lower", "Pull", "Push", "Upper"]);
    expect(Object.values(MUSCLES).every((m) => m.length > 0)).toBe(true);
  });

  it("is built from the plan alone: the same draft gives the same text", () => {
    const d = setScheduleCount(defaultDraft(), 5);
    expect(yourPlanRows(generatePlan(d))).toEqual(yourPlanRows(generatePlan(d)));
    expect(yourPlanRows(generatePlan(d)).map((r) => r.name)).toEqual(["Push", "Pull", "Legs"]);
  });
});

describe("canStartTraining", () => {
  it("accepts a generated plan and refuses an empty one", () => {
    expect(canStartTraining(generatePlan(defaultDraft()))).toBe(true);
    const outOfRange = { ...defaultDraft(), days: [0] };
    expect(generatePlan(outOfRange)).toEqual([]);
    expect(canStartTraining(generatePlan(outOfRange))).toBe(false);
  });
});
