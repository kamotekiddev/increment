import type { AnimationObject } from "lottie-react-native";

/**
 * Exercise animations are baked in the light colours. For dark mode, swap each colour role for its
 * dark twin and deepen the floor shadow, so one file per exercise serves both themes.
 * Colours come from specs/dark-mode-spec.md (figure, accent plates, steel, pads, frame).
 */
const LIGHT_TO_DARK: Readonly<Record<string, string>> = {
  "4a4a50": "c4c4bf", // figure
  "157a3b": "4fb377", // plate (accent)
  "23934f": "69c78f", // plate face
  "8c9199": "8f959c", // steel
  d3d5d9: "3a3c40", // pad top
  b7bbc1: "2b2d30", // pad side
  a3a8af: "5e636a", // frame
  "6e737a": "9aa0a7", // cable
  "7d828a": "4a4e54", // weight stack
};
const SHADOW = "000000";
const SHADOW_OPACITY_DARK = 30;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

const cache = new WeakMap<AnimationObject, AnimationObject>();

function toHex(c: number[]): string {
  return c
    .slice(0, 3)
    .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(h: string): number[] {
  return [0, 2, 4].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 10000) / 10000);
}

function staticColor(value: Json | undefined): number[] | null {
  if (value && typeof value === "object" && !Array.isArray(value) && value.a === 0 && Array.isArray(value.k)) {
    const k = value.k;
    if (k.length >= 3 && k.every((n) => typeof n === "number")) return k as number[];
  }
  return null;
}

function swap(node: Json): Json {
  if (Array.isArray(node)) return node.map(swap);
  if (node === null || typeof node !== "object") return node;
  const out: { [key: string]: Json } = {};
  for (const [key, value] of Object.entries(node)) out[key] = swap(value);
  if (out.ty === "fl" || out.ty === "st") {
    const c = staticColor(out.c);
    if (c) {
      const hex = toHex(c);
      const dark = LIGHT_TO_DARK[hex];
      if (dark) out.c = { a: 0, k: [...fromHex(dark), c[3] ?? 1] };
      if (out.ty === "fl" && hex === SHADOW) out.o = { a: 0, k: SHADOW_OPACITY_DARK };
    }
  }
  return out;
}

/** The animation in the current theme's colours. Dark copies are made once per file and cached. */
export function themedAnimation(animation: AnimationObject, dark: boolean): AnimationObject {
  if (!dark) return animation;
  let themed = cache.get(animation);
  if (!themed) {
    themed = swap(animation as unknown as Json) as unknown as AnimationObject;
    cache.set(animation, themed);
  }
  return themed;
}
