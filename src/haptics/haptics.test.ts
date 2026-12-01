import { createHaptics, HAPTIC_MOMENTS, type HapticMoment, type HapticsAdapter, type Strength } from "./haptics";

function fakeAdapter() {
  const requested: Strength[] = [];
  const adapter: HapticsAdapter = {
    light: () => void requested.push("light"),
    success: () => void requested.push("success"),
    selection: () => void requested.push("selection"),
    warning: () => void requested.push("warning"),
  };
  return { adapter, requested };
}

const table: [HapticMoment, Strength][] = [
  ["setToggled", "light"],
  ["restEnded", "success"],
  ["finishConfirmed", "success"],
  ["offerGoUp", "success"],
  ["offerStay", "light"],
  ["choiceChanged", "selection"],
  ["discardConfirmed", "warning"],
  ["deleteEverythingConfirmed", "warning"],
];

describe("haptics", () => {
  it.each(table)("%s gives one %s", (moment, strength) => {
    const { adapter, requested } = fakeAdapter();
    createHaptics(adapter)(moment);
    expect(requested).toEqual([strength]);
  });

  it("the table above covers every moment", () => {
    expect([...HAPTIC_MOMENTS].sort()).toEqual(table.map(([m]) => m).sort());
  });

  it("swallows an adapter that throws", () => {
    const boom = () => {
      throw new Error("no motor");
    };
    const haptics = createHaptics({ light: boom, success: boom, selection: boom, warning: boom });
    expect(() => haptics("setToggled")).not.toThrow();
  });

  it("swallows an adapter whose promise rejects", async () => {
    const reject = () => Promise.reject(new Error("no motor"));
    const haptics = createHaptics({ light: reject, success: reject, selection: reject, warning: reject });
    expect(() => haptics("restEnded")).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
  });

  it("swallows a missing adapter", () => {
    expect(() => createHaptics(undefined)("offerGoUp")).not.toThrow();
  });

  it("returns nothing a caller could await", () => {
    const { adapter } = fakeAdapter();
    expect(createHaptics(adapter)("setToggled")).toBeUndefined();
  });
});
