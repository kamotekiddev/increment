import { choiceChangesValue } from "./choiceTick";

describe("choiceChangesValue", () => {
  it("ticks when an unselected single choice is picked", () => {
    expect(choiceChangesValue(false, false)).toBe(true);
  });
  it("stays silent when the selected single choice is tapped again", () => {
    expect(choiceChangesValue(true, false)).toBe(false);
  });
  it("ticks on every flip of a tick box, ticking or unticking", () => {
    expect(choiceChangesValue(false, true)).toBe(true);
    expect(choiceChangesValue(true, true)).toBe(true);
  });
});
