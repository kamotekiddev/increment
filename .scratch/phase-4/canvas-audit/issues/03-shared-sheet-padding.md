# 03: Shared sheet padding follows the canvas

**What to build:** Pop-up sheets show the side padding their canvas frame draws. The shared sheet pads 24dp on the sides; the canvas sheets draw 16dp. Check each of the sheets that use the shared sheet against its frame, and change the padding so every sheet matches. A sheet whose frame draws something else keeps its own value.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Every sheet using the shared sheet is listed with its frame and the padding that frame draws.
- [ ] Title, text, buttons and links sit as drawn on each; nothing is clipped at large text sizes (the sheet still scrolls).
- [ ] Checked on Android and iOS for the Train sheets, a Settings sheet and one picker sheet.
- [ ] `npx tsc --noEmit`, `npx expo lint` and `npx jest` pass.
