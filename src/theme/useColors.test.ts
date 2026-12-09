import { useColorScheme } from "react-native";
import { useStore } from "zustand";

import { useColors } from "./index";
import { darkColors, lightColors } from "./tokens";

jest.mock("react-native", () => ({ useColorScheme: jest.fn(), Appearance: { setColorScheme: jest.fn() } }));
jest.mock("@/db/client", () => ({ db: {} }));
jest.mock("zustand", () => ({ useStore: jest.fn() }));

const mockScheme = useColorScheme as jest.Mock;
const mockStore = useStore as jest.Mock;

describe("useColors", () => {
  it.each([
    ["system", "dark", darkColors],
    ["system", "light", lightColors],
    ["system", null, lightColors],
    ["light", "dark", lightColors],
    ["dark", "light", darkColors],
    ["dark", null, darkColors],
  ])("with Appearance %p on a phone reporting %p gives the matching palette", (appearance, scheme, expected) => {
    mockStore.mockReturnValue(appearance);
    mockScheme.mockReturnValue(scheme);
    expect(useColors()).toBe(expected);
  });
});
