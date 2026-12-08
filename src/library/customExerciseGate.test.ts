import { customExercisePaywallLine, saveButtonKind } from "./customExerciseGate";

describe("saveButtonKind", () => {
  it("shows Save for Pro and Unlock Pro for everyone else", () => {
    expect(saveButtonKind(true)).toBe("save");
    expect(saveButtonKind(false)).toBe("unlock");
  });
});

describe("customExercisePaywallLine", () => {
  it("explains the paywall button to free lifters only", () => {
    expect(customExercisePaywallLine(false)).toBe("Custom exercises are part of Pro.");
    expect(customExercisePaywallLine(true)).toBeNull();
  });
});
