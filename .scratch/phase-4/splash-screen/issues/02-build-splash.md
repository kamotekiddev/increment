# 02: Splash config and assets, with the config test

**What to build:** The approved splash from ticket 01 in the app. The `expo-splash-screen` config in `app.json` gets light and dark variants (background colour and image), and the generated image files in `assets/images/` are re-exported from the brand SVGs in `assets/brand/`. A Jest test (the one seam of the spec) reads `app.json` and fails when the splash is broken. `_layout.tsx` and the hide logic stay unchanged. Branch from `main`.

**Blocked by:** 01 (owner approval of the design)

**Status:** ready-for-agent

- [ ] The splash entry sets a background colour for light and for dark, matching the approved frame (light `#EFEAFF` + `#5B3DF5` mark, dark `#2A2250` + `#8F7BFF` mark, see ticket 01).
- [ ] The splash image files are re-exported from the brand SVGs; the Android mark sits inside the safe circle.
- [ ] A Jest test asserts the entry exists, both backgrounds are set, and every image path it names exists and is a valid PNG of the expected size.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
