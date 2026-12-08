import { backButtonLabel } from "./headerLabels";

describe("backButtonLabel", () => {
  it("says Back for a back screen", () => {
    expect(backButtonLabel("back")).toBe("Back");
  });

  it("says Close for an editing screen", () => {
    expect(backButtonLabel("close")).toBe("Close");
  });

  it("names where Back goes when the screen gives a destination", () => {
    expect(backButtonLabel("back", "progress")).toBe("Back to progress");
  });
});
