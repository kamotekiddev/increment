# 01: Design the splash screen

**What to build:** A splash screen design on the design canvas, for the owner to approve. Starting point: the splash already in the owner's working tree (white Steps bars on accent `#5B3DF5`, see `docs/design-system.md`, Logo and app icon). The design decides whether the plain mark is enough or the splash needs more (for example a wordmark), and how it hands over to the first screen (Welcome on a fresh install, Today after). Light and dark must both look right.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] A `Splash` frame on the canvas (390 × 844) in the app's look.
- [x] The owner has approved it. **Ticket 02 does not start before this box is ticked.**

## Comments
- Approved by the owner on 2026-12-01. Frames `Splash` and `SplashDark` on the canvas, no wordmark, plain mark centred, 76 pt wide.
  - Light: background `#EFEAFF` (accent-tint), mark accent `#5B3DF5`.
  - Dark: background `#2A2250` (dark accent-tint), mark `#8F7BFF` (dark accent).
  - Hands over to Welcome (fresh install) or Today; no design needed for that. Both use design-system tokens only.
  - The splash no longer matches the app icon (white on `#5B3DF5`); the Logo and app icon section of `docs/design-system.md` must say so (ticket 03). The Android 12+ system splash takes the same colours.
