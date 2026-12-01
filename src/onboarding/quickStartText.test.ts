import { defaultDraft, setExperience, setGoal, setScheduleCount, toggleEquipment } from "./questionsDraft";
import { generatePlan } from "./planGenerator";
import { quickStartDefaultRows, quickStartPlanRows } from "./quickStartText";

describe("quick start text", () => {
  it("lists the four defaults in order", () => {
    expect(quickStartDefaultRows().map(({ label, value }) => ({ label, value }))).toEqual([
      { label: "Goal", value: "Stay fit and healthy" },
      { label: "Experience", value: "Just starting" },
      { label: "Schedule", value: "3 days · Mon, Wed, Fri" },
      { label: "Equipment", value: "Full gym" },
    ]);
  });

  it("tags every default row as a default and points each at its question", () => {
    const rows = quickStartDefaultRows();
    expect(rows.map((r) => r.route)).toEqual(["/goal", "/experience", "/schedule", "/equipment"]);
    expect(rows.every((r) => r.isDefault)).toBe(true);
  });

  it("shows the lifter's answers, untagged, once the draft is answered", () => {
    let d = setGoal(defaultDraft(), "build-muscle");
    d = setExperience(d, "experienced");
    d = setScheduleCount(d, 4);
    d = toggleEquipment(toggleEquipment(d, "full-gym"), "dumbbells");
    const rows = quickStartDefaultRows(d, true);
    expect(rows.map((r) => [r.label, r.value])).toEqual([
      ["Goal", "Build muscle"],
      ["Experience", "Experienced"],
      ["Schedule", "4 days · Mon, Tue, Thu, Fri"],
      ["Equipment", "Dumbbells only"],
    ]);
    expect(rows.some((r) => r.isDefault)).toBe(false);
  });

  it("shows Full gym when no equipment is ticked (an empty set counts as Full gym)", () => {
    const d = toggleEquipment(defaultDraft(), "full-gym");
    expect(d.equipment).toEqual([]);
    expect(quickStartDefaultRows(d, true).find((r) => r.label === "Equipment")?.value).toBe("Full gym");
  });

  it("tags only the rows the lifter has not changed, until they answer", () => {
    const d = setGoal(defaultDraft(), "build-muscle");
    const tags = Object.fromEntries(quickStartDefaultRows(d, false).map((r) => [r.label, r.isDefault]));
    expect(tags).toEqual({ Goal: false, Experience: true, Schedule: true, Equipment: true });
  });

  it("unticking all Equipment is a change: the row reads Full gym but loses its Default tag", () => {
    const d = toggleEquipment(defaultDraft(), "full-gym");
    const row = quickStartDefaultRows(d, false).find((r) => r.label === "Equipment");
    expect(row?.value).toBe("Full gym");
    expect(row?.isDefault).toBe(false);
  });

  it("keeps the Default tags when the draft is not answered", () => {
    expect(quickStartDefaultRows(defaultDraft(), false).every((r) => r.isDefault)).toBe(true);
  });

  it("builds the plan rows from the plan: days, name, real exercise names and the count", () => {
    const plan = generatePlan(defaultDraft());
    const rows = quickStartPlanRows(plan);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      days: "Mon · Fri",
      name: "Full body A",
      subtitle: `${plan[0].exercises.join(", ")} · 4 exercises`,
      label: "Full body A, Monday and Friday, 4 exercises",
    });
    expect(rows[1].days).toBe("Wed");
    expect(rows[1].subtitle.endsWith(" · 4 exercises")).toBe(true);
  });

  it("follows the draft: 5 days shows Push, Pull, Legs", () => {
    const rows = quickStartPlanRows(generatePlan(setScheduleCount(defaultDraft(), 5)));
    expect(rows.map((r) => r.name)).toEqual(["Push", "Pull", "Legs"]);
    expect(rows[0].label).toMatch(/^Push, .+, \d+ exercises$/);
    expect(rows[0].days).toBe("Mon · Thu");
  });
});
