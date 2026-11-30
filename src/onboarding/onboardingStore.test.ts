import { routines } from "@/db/schema";
import { seedLibrary } from "@/db/seed";
import { createUnitStore } from "@/settings/unitStore";
import { readUnit } from "@/settings/unitSetting";

import { createTestDb } from "../../test-support/testDb";
import { isOnboarded } from "./onboarding";
import { generatePlan } from "./planGenerator";
import { createOnboardingStore } from "./onboardingStore";
import { defaultDraft, setUnits } from "./questionsDraft";
import { createQuestionsStore } from "./questionsStore";

const STARTER = generatePlan(defaultDraft());

function build(db: ReturnType<typeof createTestDb>) {
  const unitStore = createUnitStore(db);
  const refreshReminders = jest.fn();
  const store = createOnboardingStore(db, { unitStore, refreshReminders });
  return { store, unitStore, refreshReminders };
}

describe("onboarding store", () => {
  it("is not onboarded until loaded, and loads a fresh database as not onboarded", () => {
    const store = build(createTestDb()).store;
    expect(store.getState().onboarded).toBe(false);
    store.getState().load();
    expect(store.getState().onboarded).toBe(false);
  });

  it("finish saves the flag, tells subscribers and survives a reload", () => {
    const db = createTestDb();
    const { store } = build(db);
    store.getState().load();
    const seen: boolean[] = [];
    store.subscribe((s) => seen.push(s.onboarded));
    store.getState().finish();
    expect(seen).toEqual([true]);
    expect(isOnboarded(db)).toBe(true);

    const reopened = build(db).store;
    reopened.getState().load();
    expect(reopened.getState().onboarded).toBe(true);
  });

  it("finish (Welcome back's Done) sets the flag only: no routines, no unit change, no reminders refresh", () => {
    const db = createTestDb();
    seedLibrary(db);
    const { store, unitStore, refreshReminders } = build(db);
    unitStore.getState().load();
    store.getState().load();
    store.getState().finish();
    expect(isOnboarded(db)).toBe(true);
    expect(db.select().from(routines).all()).toHaveLength(0);
    expect(readUnit(db)).toBe("kg");
    expect(refreshReminders).not.toHaveBeenCalled();
  });

  it("finish after a finishWithPlan does not duplicate or remove the plan", () => {
    const db = createTestDb();
    seedLibrary(db);
    const { store } = build(db);
    store.getState().load();
    store.getState().finishWithPlan(STARTER, "lb");
    store.getState().finish();
    expect(db.select().from(routines).all()).toHaveLength(2);
    expect(readUnit(db)).toBe("lb");
  });

  it("load alone writes nothing", () => {
    const db = createTestDb();
    build(db).store.getState().load();
    expect(isOnboarded(db)).toBe(false);
  });
});

describe("onboarding store finishWithPlan", () => {
  it("creates the plan, saves the unit, flips the flag for subscribers and writes it to the database", () => {
    const db = createTestDb();
    seedLibrary(db);
    const { store } = build(db);
    store.getState().load();
    const seen: boolean[] = [];
    store.subscribe((s) => seen.push(s.onboarded));
    store.getState().finishWithPlan(STARTER, "lb");
    expect(seen).toEqual([true]);
    expect(isOnboarded(db)).toBe(true);
    expect(readUnit(db)).toBe("lb");
    expect(db.select().from(routines).all()).toHaveLength(2);
  });

  it("stays not onboarded, saves nothing and rethrows when the library is missing", () => {
    const db = createTestDb();
    const { store } = build(db);
    store.getState().load();
    expect(() => store.getState().finishWithPlan(STARTER, "lb")).toThrow();
    expect(store.getState().onboarded).toBe(false);
    expect(isOnboarded(db)).toBe(false);
    expect(readUnit(db)).toBe("kg");
    expect(db.select().from(routines).all()).toHaveLength(0);
  });

  it("leaves the shared unit store at the picked unit and refreshes reminders once", () => {
    const db = createTestDb();
    seedLibrary(db);
    const { store, unitStore, refreshReminders } = build(db);
    unitStore.getState().load();
    expect(unitStore.getState().unit).toBe("kg");
    store.getState().finishWithPlan(STARTER, "lb");
    expect(unitStore.getState().unit).toBe("lb");
    expect(refreshReminders).toHaveBeenCalledTimes(1);
  });

  it("leaves the unit store and reminders alone when it fails", () => {
    const db = createTestDb();
    const { store, unitStore, refreshReminders } = build(db);
    unitStore.getState().load();
    expect(() => store.getState().finishWithPlan(STARTER, "lb")).toThrow();
    expect(unitStore.getState().unit).toBe("kg");
    expect(refreshReminders).not.toHaveBeenCalled();
  });

  it("is onboarded once the plan is committed, even when a step after it throws, and a retry adds nothing", () => {
    const db = createTestDb();
    seedLibrary(db);
    const { store, refreshReminders } = build(db);
    refreshReminders.mockImplementation(() => {
      throw new Error("scheduling failed");
    });
    store.getState().load();
    expect(() => store.getState().finishWithPlan(STARTER, "lb")).not.toThrow();
    expect(store.getState().onboarded).toBe(true);
    expect(isOnboarded(db)).toBe(true);
    store.getState().finishWithPlan(STARTER, "lb");
    expect(db.select().from(routines).all()).toHaveLength(2);
  });
});

describe("finishWithPlan with the questions draft's unit", () => {
  function startWith(unit: "kg" | "lb") {
    const db = createTestDb();
    seedLibrary(db);
    const { store } = build(db);
    store.getState().load();
    const questions = createQuestionsStore();
    if (unit === "lb") questions.getState().update((d) => setUnits(d, "lb"));
    store.getState().finishWithPlan(STARTER, questions.getState().draft.units);
    return db;
  }

  it("saves kg when Units was left on its default", () => {
    const db = startWith("kg");
    expect(readUnit(db)).toBe("kg");
    expect(db.select().from(routines).all()).toHaveLength(2);
  });

  it("saves lb when Pounds was picked, with the same plan", () => {
    const db = startWith("lb");
    expect(readUnit(db)).toBe("lb");
    expect(db.select().from(routines).all()).toHaveLength(2);
  });
});

describe("finishWithPlan with no plan (I'll build my own routines)", () => {
  it("saves the unit, flips the flag and creates no routines; a repeat changes nothing", () => {
    const db = createTestDb();
    seedLibrary(db);
    const { store, refreshReminders } = build(db);
    store.getState().load();
    store.getState().finishWithPlan([], "lb");
    store.getState().finishWithPlan([], "kg");
    expect(store.getState().onboarded).toBe(true);
    expect(isOnboarded(db)).toBe(true);
    expect(readUnit(db)).toBe("lb");
    expect(db.select().from(routines).all()).toHaveLength(0);
    expect(refreshReminders).toHaveBeenCalled();
  });
});
