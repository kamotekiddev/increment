import { generatePlan } from "./planGenerator";
import { defaultDraft, setExperience, setGoal, setScheduleCount, setUnits, toggleEquipment } from "./questionsDraft";
import { canStartTraining, MUSCLES, yourPlanChips, yourPlanSummary, yourPlanWeek, exerciseCountLabel } from "./yourPlanText";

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
    expect(yourPlanChips(d)).toEqual(["Build muscle", "Some experience", "Full gym", "lb"]);
  });

  it("the Equipment chip names the level the plan used: richest ticked, an empty selection reads Full gym", () => {
    let d = toggleEquipment(toggleEquipment(toggleEquipment(defaultDraft(), "full-gym"), "dumbbells"), "bodyweight");
    expect(yourPlanChips(d)[2]).toBe("Dumbbells only");
    d = toggleEquipment(toggleEquipment(toggleEquipment(d, "dumbbells"), "bodyweight"), "home-barbell");
    expect(yourPlanChips(d)[2]).toBe("Home gym with a barbell");
    d = toggleEquipment(d, "home-barbell");
    expect(d.equipment).toEqual([]);
    expect(yourPlanChips(d)[2]).toBe("Full gym");
  });

  it("shows each trained day with its routine, Sunday first like the Routines tab", () => {
    const d = { ...setExperience(defaultDraft(), "experienced"), days: [1, 3, 5] };
    const week = yourPlanWeek(generatePlan(d));
    expect(week.filter((w) => w.routine).map((w) => [w.label, w.routine?.name, w.routine?.subtitle.split(" · ")[1]])).toEqual([
      ["Tue", "Full body A", "5 exercises"],
      ["Thu", "Full body B", "5 exercises"],
      ["Sat", "Full body A", "5 exercises"],
    ]);
  });

  it("has a muscles line for each of the seven routine types", () => {
    expect(Object.keys(MUSCLES).sort()).toEqual(["Full body A", "Full body B", "Legs", "Lower", "Pull", "Push", "Upper"]);
    expect(Object.values(MUSCLES).every((m) => m.length > 0)).toBe(true);
  });

  it("is built from the plan alone: the same draft gives the same text", () => {
    const d = setScheduleCount(defaultDraft(), 5);
    expect(yourPlanWeek(generatePlan(d))).toEqual(yourPlanWeek(generatePlan(d)));
    expect(yourPlanWeek(generatePlan(d)).flatMap((w) => (w.routine ? [w.routine.name] : []))).toEqual(["Push", "Pull", "Legs", "Push", "Pull"]);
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

describe("exerciseCountLabel", () => {
  it("is singular for one exercise and plural otherwise", () => {
    expect(exerciseCountLabel(1)).toBe("1 exercise");
    expect(exerciseCountLabel(4)).toBe("4 exercises");
  });
});

describe("Your plan week", () => {
  it("lists seven days, Sunday first, with a routine on each trained day and a rest on the others", () => {
    const week = yourPlanWeek(generatePlan(setScheduleCount(defaultDraft(), 2)));
    expect(week.map((w) => w.label)).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    expect(week.filter((w) => w.routine).map((w) => [w.label, w.routine?.name])).toEqual([
      ["Mon", "Upper"],
      ["Thu", "Lower"],
    ]);
    expect(week[0].routine).toBeNull();
    expect(week[1].routine?.label).toBe("Monday, Upper, 4 exercises");
  });
});
