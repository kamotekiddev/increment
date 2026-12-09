import { useColorScheme } from "react-native";

import { useColors } from "./index";
import { darkColors, lightColors } from "./tokens";

jest.mock("react-native", () => ({ useColorScheme: jest.fn() }));

const mockScheme = useColorScheme as jest.Mock;

describe("useColors", () => {
  it.each([
    ["dark", darkColors],
    ["light", lightColors],
    [null, lightColors],
  ])("gives the palette for scheme %p", (scheme, expected) => {
    mockScheme.mockReturnValue(scheme);
    expect(useColors()).toBe(expected);
  });
});
