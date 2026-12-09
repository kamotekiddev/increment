import { settings } from "@/db/schema";

import { createTestDb } from "../../test-support/testDb";
import { APPEARANCE_KEY, readAppearance } from "./appearanceSetting";
import { createAppearanceStore } from "./appearanceStore";

describe("appearance store", () => {
  it("is System until loaded, and a new database gives System", () => {
    const db = createTestDb();
    const store = createAppearanceStore(db, () => {});
    expect(store.getState().appearance).toBe("system");
    store.getState().load();
    expect(store.getState().appearance).toBe("system");
  });

  it("holds the saved choice after the database is reopened", () => {
    const db = createTestDb();
    createAppearanceStore(db, () => {}).getState().setAppearance("dark");

    const reopened = createAppearanceStore(db, () => {});
    reopened.getState().load();
    expect(reopened.getState().appearance).toBe("dark");
  });

  it("saves a change and tells subscribers", () => {
    const db = createTestDb();
    const store = createAppearanceStore(db, () => {});
    const seen: string[] = [];
    store.subscribe((s) => seen.push(s.appearance));
    store.getState().setAppearance("light");
    store.getState().setAppearance("system");
    expect(seen).toEqual(["light", "system"]);
    expect(readAppearance(db)).toBe("system");
  });

  it("applies the theme to the phone's UI layer, on load and on every change, before readers are told", () => {
    const db = createTestDb();
    const log: string[] = [];
    const store = createAppearanceStore(db, (a) => log.push(`apply ${a}`));
    store.subscribe((s) => log.push(`notify ${s.appearance}`));
    store.getState().setAppearance("dark");
    store.getState().load();
    expect(log).toEqual(["apply dark", "notify dark", "apply dark", "notify dark"]);
  });

  it("falls back to System when the stored value cannot be read", () => {
    const db = createTestDb();
    db.insert(settings).values({ key: APPEARANCE_KEY, value: "banana" }).run();
    const store = createAppearanceStore(db, () => {});
    store.getState().load();
    expect(store.getState().appearance).toBe("system");
  });
});
