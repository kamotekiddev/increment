import { useColorScheme } from "react-native";

import { useColors } from "./index";
import { appearanceState } from "./appearanceState";
import { darkColors, lightColors } from "./tokens";

jest.mock("react-native", () => ({ useColorScheme: jest.fn() }));
jest.mock("zustand", () => ({ useStore: (store: { getState: () => { appearance: string } }, pick: (s: { appearance: string }) => string) => pick(store.getState()) }));

const mockScheme = useColorScheme as jest.Mock;

describe("useColors", () => {
  it.each([
    ["system", "dark", darkColors],
    ["system", "light", lightColors],
    ["system", null, lightColors],
    ["light", "dark", lightColors],
    ["dark", "light", darkColors],
    ["dark", null, darkColors],
  ] as const)("with Appearance %p on a phone reporting %p gives the matching palette", (appearance, scheme, expected) => {
    appearanceState.setState({ appearance });
    mockScheme.mockReturnValue(scheme);
    expect(useColors()).toBe(expected);
  });
});
