import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { PNG } from "pngjs";

import { lightColors } from "@/theme/tokens";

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

/** The decoded image and the bounding box of its visible (non-transparent) pixels. */
function readMark(path: string) {
  const png = PNG.sync.read(readFileSync(path));
  let left = png.width;
  let top = png.height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (png.data[(y * png.width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  return { png, box: { left, top, right, bottom } };
}

/** The "#RRGGBB" colour of the pixel at the centre of the image. */
function centreColour(png: PNG): string {
  const i = (Math.floor(png.height / 2) * png.width + Math.floor(png.width / 2)) * 4;
  const hex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${hex(png.data[i])}${hex(png.data[i + 1])}${hex(png.data[i + 2])}`.toUpperCase();
}

// Expected values: the approved splash (ticket 01) and the Android 12+ splash geometry
// (288 dp canvas, the mark must sit inside the 192 dp safe circle).
// The light pair comes from the design tokens so a token change fails here instead of
// silently drifting from app.json. The app has no dark theme, so the dark pair has no token.
const DARK_BACKGROUND = "#2A2250";
const DARK_MARK = "#8F7BFF";
const LIGHT_BACKGROUND = lightColors.accentTint;
const LIGHT_MARK = lightColors.accent;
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

  it.each([
    ["light", splash?.image, LIGHT_MARK],
    ["dark", splash?.dark?.image, DARK_MARK],
  ])("the %s image has its mark colour at the centre", (_theme, image, mark) => {
    const { png } = readMark(join(root, image ?? "missing"));
    expect(centreColour(png)).toBe(mark.toUpperCase());
  });

  it.each([
    ["light", splash?.image],
    ["dark", splash?.dark?.image],
  ])("keeps the %s mark inside the Android 12+ safe circle", (_theme, image) => {
    // The plugin scales the image to imageWidth and centres it on the 288 dp canvas, so the
    // mark's bounding box scales the same way. Its corners are the farthest points from the centre.
    const { png, box } = readMark(join(root, image ?? "missing"));
    const scale = (splash?.imageWidth ?? Infinity) / png.width;
    const farthestX = Math.max(png.width / 2 - box.left, box.right - png.width / 2) * scale;
    const farthestY = Math.max(png.height / 2 - box.top, box.bottom - png.height / 2) * scale;
    expect(Math.hypot(farthestX, farthestY)).toBeLessThanOrEqual(SAFE_CIRCLE_DIAMETER / 2);
  });
});
