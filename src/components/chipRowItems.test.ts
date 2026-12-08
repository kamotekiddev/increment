import { chipRowItems, clearButtonVisible } from "./chipRowItems";

describe("chipRowItems", () => {
  it("marks only the active option selected", () => {
    expect(chipRowItems(["Chest", "Back"], "Back", false)).toEqual([
      { key: "Chest", label: "Chest", selected: false },
      { key: "Back", label: "Back", selected: true },
    ]);
  });

  it("puts an All chip first, selected when nothing is active", () => {
    const items = chipRowItems(["Chest"], null, true);
    expect(items[0]).toEqual({ key: "__all", label: "All", selected: true });
    expect(items[1].selected).toBe(false);
  });

  it("deselects All once an option is active", () => {
    expect(chipRowItems(["Chest"], "Chest", true)[0].selected).toBe(false);
  });
});

describe("clearButtonVisible", () => {
  it("shows only while the field has text", () => {
    expect(clearButtonVisible("")).toBe(false);
    expect(clearButtonVisible("be")).toBe(true);
  });
});
