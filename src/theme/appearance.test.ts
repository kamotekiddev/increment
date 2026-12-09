import { nativeOverride, parseAppearance, resolveScheme } from "./appearance";

describe("resolveScheme", () => {
  it.each([
    ["system", "dark", "dark"],
    ["system", "light", "light"],
    ["system", null, "light"],
    ["system", undefined, "light"],
    ["light", "dark", "light"],
    ["light", "light", "light"],
    ["dark", "light", "dark"],
    ["dark", null, "dark"],
  ] as const)("Appearance %s on a phone reporting %s draws %s", (appearance, phone, expected) => {
    expect(resolveScheme(appearance, phone)).toBe(expected);
  });
});

describe("parseAppearance", () => {
  it.each(["system", "light", "dark"])("keeps %s", (value) => {
    expect(parseAppearance(value)).toBe(value);
  });

  it.each([undefined, null, "banana", 3, "", "DARK"])("reads %p as System", (value) => {
    expect(parseAppearance(value)).toBe("system");
  });
});

describe("nativeOverride", () => {
  it("removes the override for System and forces the chosen theme otherwise", () => {
    expect(nativeOverride("system")).toBe("auto");
    expect(nativeOverride("light")).toBe("light");
    expect(nativeOverride("dark")).toBe("dark");
  });
});
