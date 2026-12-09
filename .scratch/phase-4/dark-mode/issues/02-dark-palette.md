# 02: Dark palette from the canvas

**What to build:** The dark palette in code equals the canvas `DarkColours` frame, so on a dark phone every screen already uses the approved colours. The dark set keeps the same keys as the light set. New role tokens for what the canvas names and the code lacks (Hairline, Selected segment, Control, Track) exist in both palettes, with the light values from the canvas "Light (current)" column. A pair that fails the contrast check is reported to the owner and left as drawn until they decide.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Every dark value matches the canvas `DarkColours` frame; the splash keeps its own colours.
- [ ] The new roles exist in light and dark, and the type still forces both sets to have the same keys.
- [ ] The contrast test covers every text and icon pair in both palettes and passes, or lists each failing pair for the owner.
- [ ] The light palette's existing values are unchanged.
- [ ] The exported PDF report still uses light only.

## Comments
- Built on `feat/dark-mode`. Mapping and the four derived values, plus one table/frame conflict for the owner, are in `.scratch/phase-4/dark-mode/notes.md`. Contrast passes for every pair in both palettes.
