import { APPEARANCE_OPTIONS, appearanceNote } from "./appearanceText";

describe("appearanceNote", () => {
  it("explains the selected option, as drawn on the canvas", () => {
    expect(appearanceNote("system")).toBe("System follows your phone's light or dark setting.");
    expect(appearanceNote("light")).toBe("Always light, whatever your phone is set to.");
    expect(appearanceNote("dark")).toBe("Always dark, whatever your phone is set to.");
  });
});

describe("APPEARANCE_OPTIONS", () => {
  it("lists System, Light, Dark in that order", () => {
    expect(APPEARANCE_OPTIONS.map((o) => o.label)).toEqual(["System", "Light", "Dark"]);
  });
});
