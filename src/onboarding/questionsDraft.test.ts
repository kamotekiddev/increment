import { routines } from "@/db/schema";
import { seedLibrary } from "@/db/seed";
import { readUnit } from "@/settings/unitSetting";
import { createReminderStore } from "@/settings/reminderStore";
import { createUnitStore } from "@/settings/unitStore";

import { createTestDb } from "../../test-support/testDb";
import { isOnboarded } from "./onboarding";
import { generatePlan } from "./planGenerator";
import { createOnboardingStore } from "./onboardingStore";
import {
  defaultDraft,
  scheduleCount,
  scheduleHint,
  setExperience,
  setGoal,
  setScheduleCount,
  setUnits,
  splitFor,
  toggleEquipment,
  toggleScheduleDay,
} from "./questionsDraft";
import { createQuestionsStore } from "./questionsStore";
import { quickStartDefaultRows } from "./quickStartText";

const STARTER = generatePlan(defaultDraft());

describe("questions draft", () => {
  it("defaults to the Quick start answers", () => {
    expect(defaultDraft()).toEqual({
      goal: "stay-fit",
      experience: "just-starting",
      days: [0, 2, 4],
      equipment: ["full-gym"],
      units: "kg",
    });
  });

  it("Quick start lists its defaults from the draft", () => {
    expect(quickStartDefaultRows().map(({ label, value }) => ({ label, value }))).toEqual([
      { label: "Goal", value: "Stay fit and healthy" },
      { label: "Experience", value: "Just starting" },
      { label: "Schedule", value: "3 days · Mon, Wed, Fri" },
      { label: "Equipment", value: "Full gym" },
    ]);
  });

  it("changing one answer changes only that answer", () => {
    const d = defaultDraft();
    expect(setGoal(d, "lose-fat")).toEqual({ ...d, goal: "lose-fat" });
    expect(setExperience(d, "experienced")).toEqual({ ...d, experience: "experienced" });
    expect(setUnits(d, "lb")).toEqual({ ...d, units: "lb" });
  });

  it("equipment toggles on and off and may end empty", () => {
    let d = toggleEquipment(defaultDraft(), "dumbbells");
    expect(d.equipment).toEqual(["full-gym", "dumbbells"]);
    d = toggleEquipment(toggleEquipment(d, "full-gym"), "dumbbells");
    expect(d.equipment).toEqual([]);
  });

  it("setScheduleCount ignores a count that is not a number", () => {
    const d = defaultDraft();
    expect(setScheduleCount(d, Number.NaN)).toBe(d);
  });

  it("setScheduleCount ticks the default days and the count reads back", () => {
    const expected: Record<number, number[]> = {
      2: [0, 3],
      3: [0, 2, 4],
      4: [0, 1, 3, 4],
      5: [0, 1, 2, 3, 4],
      6: [0, 1, 2, 3, 4, 5],
    };
    for (const n of [2, 3, 4, 5, 6]) {
      const d = setScheduleCount(toggleScheduleDay(defaultDraft(), 6), n);
      expect(d.days).toEqual(expected[n]);
      expect(scheduleCount(d)).toBe(n);
    }
  });

  it("toggleScheduleDay ticks and unticks with the count following", () => {
    let d = toggleScheduleDay(defaultDraft(), 6);
    expect(d.days).toEqual([0, 2, 4, 6]);
    expect(scheduleCount(d)).toBe(4);
    d = toggleScheduleDay(d, 2);
    expect(d.days).toEqual([0, 4, 6]);
    expect(scheduleCount(d)).toBe(3);
  });

  it("toggleScheduleDay refuses to go below 2 or above 6", () => {
    const two = setScheduleCount(defaultDraft(), 2);
    expect(toggleScheduleDay(two, 0)).toBe(two);
    const six = setScheduleCount(defaultDraft(), 6);
    expect(toggleScheduleDay(six, 6)).toBe(six);
  });

  it("splitFor and the hint", () => {
    expect([2, 3, 4, 5, 6].map(splitFor)).toEqual([
      "Upper/Lower",
      "Full body A/B",
      "Upper/Lower",
      "Push/Pull/Legs",
      "Push/Pull/Legs",
    ]);
    expect(scheduleHint(3)).toBe("3 days a week suits a Full body A/B split.");
    expect(scheduleHint(5)).toBe("5 days a week suits a Push/Pull/Legs split.");
  });
});

describe("questions store", () => {
  it("starts at the defaults, holds answers and resets to the defaults", () => {
    const store = createQuestionsStore();
    expect(store.getState().draft).toEqual(defaultDraft());
    store.getState().update((d) => setUnits(setGoal(d, "build-muscle"), "lb"));
    expect(store.getState().draft.units).toBe("lb");
    store.getState().reset();
    expect(store.getState().draft).toEqual(defaultDraft());
  });

  it("resets when onboarding finishes", () => {
    const db = createTestDb();
    seedLibrary(db);
    const onboarding = createOnboardingStore(db, {
      unitStore: createUnitStore(db),
      refreshReminders: jest.fn(),
      reminderStore: createReminderStore(db),
      requestPermission: jest.fn().mockResolvedValue(true),
    });
    const store = createQuestionsStore(onboarding);
    store.getState().update((d) => setGoal(d, "get-stronger"));
    onboarding.getState().finishWithPlan(STARTER, "kg");
    expect(store.getState().draft).toEqual(defaultDraft());
  });

  it("writes nothing to the database", () => {
    const db = createTestDb();
    const store = createQuestionsStore();
    store.getState().update((d) => setUnits(setScheduleCount(toggleEquipment(d, "bodyweight"), 5), "lb"));
    store.getState().reset();
    expect(isOnboarded(db)).toBe(false);
    expect(db.select().from(routines).all()).toHaveLength(0);
    expect(readUnit(db)).toBe("kg");
  });
});
