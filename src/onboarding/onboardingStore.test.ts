import { routines } from "@/db/schema";
import { seedLibrary } from "@/db/seed";
import { createUnitStore } from "@/settings/unitStore";
import { createReminderStore } from "@/settings/reminderStore";
import { readReminderSettings } from "@/settings/reminderSetting";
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
  const reminderStore = createReminderStore(db);
  const requestPermission = jest.fn<Promise<boolean>, []>().mockResolvedValue(true);
  const store = createOnboardingStore(db, { unitStore, refreshReminders, reminderStore, requestPermission });
  return { store, unitStore, refreshReminders, reminderStore, requestPermission };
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

describe("Reminders step", () => {
  const EVENING = 1080;
  function started(plan = STARTER) {
    const db = createTestDb();
    seedLibrary(db);
    const parts = build(db);
    parts.store.getState().load();
    parts.store.getState().finishWithPlan(plan, "kg");
    parts.refreshReminders.mockClear();
    return { db, ...parts };
  }

  it("opens after Start training with the plan's days, and is already saved (a killed app reopens on Today)", () => {
    const { db, store } = started();
    // The starter plan trains Mon, Wed, Fri.
    expect(store.getState().remindersStepDays).toBe(0b0010101);
    expect(isOnboarded(db)).toBe(true);
    const reopened = build(db).store;
    reopened.getState().load();
    expect(reopened.getState().onboarded).toBe(true);
    expect(reopened.getState().remindersStepDays).toBe(0);
  });

  it("does not open for a plan with no routines", () => {
    const { store } = started([]);
    expect(store.getState().remindersStepDays).toBe(0);
  });

  it("does not open for routines without days", () => {
    const { store } = started(STARTER.map((r) => ({ ...r, days: 0 })));
    expect(store.getState().remindersStepDays).toBe(0);
  });

  it("Turn on reminders with permission granted saves on at the chosen time and schedules once", async () => {
    const { db, store, refreshReminders } = started();
    await expect(store.getState().turnOnReminders(EVENING)).resolves.toBe(true);
    expect(readReminderSettings(db)).toEqual({ remindersOn: true, reminderTimeMin: 1080 });
    expect(refreshReminders).toHaveBeenCalledTimes(1);
    expect(store.getState().remindersStepDays).toBe(0);
  });

  it("saves a picked time such as 7:00 AM", async () => {
    const { db, store } = started();
    await store.getState().turnOnReminders(420);
    expect(readReminderSettings(db)).toEqual({ remindersOn: true, reminderTimeMin: 420 });
  });

  it("shows on in Settings' store at the same time", async () => {
    const { store, reminderStore } = started();
    await store.getState().turnOnReminders(720);
    expect(reminderStore.getState().remindersOn).toBe(true);
    expect(reminderStore.getState().reminderTimeMin).toBe(720);
  });

  it("with permission denied leaves reminders off, writes nothing, still closes the step and never throws", async () => {
    const { db, store, requestPermission, refreshReminders } = started();
    requestPermission.mockResolvedValue(false);
    await expect(store.getState().turnOnReminders(420)).resolves.toBe(false);
    expect(readReminderSettings(db)).toEqual({ remindersOn: false, reminderTimeMin: 1080 });
    expect(refreshReminders).not.toHaveBeenCalled();
    expect(store.getState().remindersStepDays).toBe(0);
  });

  it("Not now writes nothing and closes the step", () => {
    const { db, store, requestPermission, refreshReminders } = started();
    store.getState().closeRemindersStep();
    expect(store.getState().remindersStepDays).toBe(0);
    expect(requestPermission).not.toHaveBeenCalled();
    expect(refreshReminders).not.toHaveBeenCalled();
    expect(readReminderSettings(db)).toEqual({ remindersOn: false, reminderTimeMin: 1080 });
  });

  it("a repeated Start training (Back) neither adds the plan again nor reopens a closed step", () => {
    const { db, store } = started();
    store.getState().closeRemindersStep();
    store.getState().finishWithPlan(STARTER, "kg");
    expect(db.select().from(routines).all()).toHaveLength(2);
    expect(store.getState().remindersStepDays).toBe(0);
  });
});
