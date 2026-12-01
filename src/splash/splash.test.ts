import { existsSync, readFileSync } from "fs";
import { join } from "path";

type SplashOptions = {
  backgroundColor?: string;
  image?: string;
  imageWidth?: number;
  dark?: { backgroundColor?: string; image?: string };
};

const root = join(__dirname, "..", "..");
const appConfig = JSON.parse(readFileSync(join(root, "app.json"), "utf8")) as {
  expo: { plugins: (string | [string, SplashOptions])[] };
};

const entry = appConfig.expo.plugins.find(
  (p): p is [string, SplashOptions] => Array.isArray(p) && p[0] === "expo-splash-screen",
);
const splash = entry?.[1];

/** Width and height from the PNG header, or null when the file is not a PNG. */
function pngSize(path: string): { width: number; height: number } | null {
  const bytes = readFileSync(path);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(signature)) return null;
  if (bytes.subarray(12, 16).toString("ascii") !== "IHDR") return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// Expected values: the approved splash (ticket 01) and the Android 12+ splash geometry
// (288 dp canvas, the mark must sit inside the 192 dp safe circle).
const LIGHT_BACKGROUND = "#EFEAFF";
const DARK_BACKGROUND = "#2A2250";
const IMAGE_SIZE = 288;
const SAFE_CIRCLE_DIAMETER = 192;

describe("splash screen config", () => {
  it("has an expo-splash-screen entry", () => {
    expect(splash).toBeDefined();
  });

  it("sets the approved background for light and for dark", () => {
    expect(splash?.backgroundColor?.toUpperCase()).toBe(LIGHT_BACKGROUND);
    expect(splash?.dark?.backgroundColor?.toUpperCase()).toBe(DARK_BACKGROUND);
  });

  it("names a light and a dark image, and they are different files", () => {
    expect(splash?.image).toBeTruthy();
    expect(splash?.dark?.image).toBeTruthy();
    expect(splash?.dark?.image).not.toBe(splash?.image);
  });

  it.each([
    ["light", splash?.image],
    ["dark", splash?.dark?.image],
  ])("the %s image exists and is a 288 px square PNG", (_theme, image) => {
    const path = join(root, image ?? "missing");
    expect(existsSync(path)).toBe(true);
    expect(pngSize(path)).toEqual({ width: IMAGE_SIZE, height: IMAGE_SIZE });
  });

  it("keeps the mark inside the Android 12+ safe circle", () => {
    // The square mark is centred, so its corners are the farthest points from the centre.
    const half = (splash?.imageWidth ?? Infinity) / 2;
    expect(Math.hypot(half, half)).toBeLessThanOrEqual(SAFE_CIRCLE_DIAMETER / 2);
  });
});
