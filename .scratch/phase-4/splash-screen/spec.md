Status: ready-for-agent

# Splash screen (Phase 4, feature 7)

Status: built on `feature/splash-screen` (tickets 01 to 03); owner phone check pending (ticket 04)

## Problem Statement

When a lifter opens Increment, the phone shows the native splash until fonts and the database are ready. Before this feature it was the white Steps bars on accent `#5B3DF5` with no dark variant and no approved design. The owner approved a `Splash` frame on the design canvas (2026-12-01): the plain mark in accent on accent tint, with a dark pair. Phase 4's gate (install to first logged set in under 3 minutes) starts with this first moment, and it must look finished.

## Solution

The owner designs and approves a `Splash` frame on the design canvas first (ticket 01, ready-for-human). Only then is the approved splash built: the `expo-splash-screen` config in `app.json` and the generated image files re-exported from the brand SVGs (ticket 02). On launch the lifter sees the splash in the app's look, light or dark by the phone's setting, and it hands over to Welcome on a fresh install or Today after, with no white flash and no stuck splash.

## User Stories

1. As a lifter opening Increment for the first time, I want a branded splash, so that the app feels finished from the first second.
2. As a lifter, I want the splash to show the Steps mark, so that it matches the app icon I just tapped.
3. As a lifter whose phone is in dark mode, I want a splash that looks right in dark, so that I am not hit by a bright screen at night.
4. As a lifter whose phone is in light mode, I want a splash that looks right in light, so that it matches the rest of the app.
5. As a lifter, I want no white flash between the splash and the first screen, so that the app feels smooth.
6. As a lifter on a fresh install, I want the splash to hand over to Welcome, so that I start onboarding.
7. As a returning lifter, I want the splash to hand over to Today, so that I get straight to my workout.
8. As a lifter on a slow phone, I want the splash to stay until the app is ready, so that I never see a half-loaded screen.
9. As a lifter whose database fails to open, I want the splash to still go away and show the error screen, so that I am not stuck on the splash forever.
10. As a lifter on an iPhone, I want the splash centred and sized like the icon, so that it is not cropped on any screen size.
11. As a lifter on Android 12 or newer, I want the system splash to use the Steps mark in its icon circle, so that it does not show a generic icon.
12. As a lifter on a small or large Android phone, I want the mark to sit inside the safe area, so that it is never cut off.
13. As a lifter using the largest text size or reduce motion, I want the splash to be unaffected, so that it stays the same.
14. As the owner, I want to approve the splash on the canvas before any build, so that I do not review a finished build I dislike.
15. As the owner, I want the approved frame to be the source of truth, so that the build matches it on iOS and Android, light and dark.
16. As the owner, I want a clear check on a development build, so that I know I saw the real splash and not Expo Go's.
17. As the owner, I want `docs/design-system.md` to describe the splash as built, so that a later change starts from facts.
18. As a developer, I want the splash assets generated from the brand SVGs in `assets/brand/`, so that a mark change re-exports in one pass.
19. As a developer, I want a test that fails when the splash config or its image files are broken, so that a bad rename is caught before a build.
20. As a developer, I want the root layout to stay unchanged, so that the existing hide logic is not put at risk by a visual change.

## Implementation Decisions

- **Gate**: ticket 01 (design the `Splash` frame, 390 × 844, light and dark, in the app's look) is ready-for-human. Ticket 02 (build) stays blocked until the owner ticks approval. Nothing is built before that.
- **Design inputs**: the approved design is the plain Steps mark in accent `#5B3DF5` on accent tint `#EFEAFF`, with a dark pair (mark `#8F7BFF` on `#2A2250`), no wordmark (see Logo and app icon in the design system). It hands over to Welcome (fresh install) or Today. Mark rules apply: no recolouring individual bars, no fourth bar, and only white, `bg`, `accent-tint` or accent behind or in the mark.
- **Light and dark**: the splash config gets a light and a dark variant (background colour and image), per the approved frame. The app already follows the system appearance.
- **Config**: the `expo-splash-screen` plugin entry in the app config is the only configuration surface. It names the background colours, the image files and the image width. Android 12+ uses the system splash with the same mark.
- **Assets**: the splash image files in the images folder are re-exported from the brand SVGs, following the existing rule that generated files are re-exported when the mark changes. The Android splash mark stays inside the safe circle.
- **Hand-over unchanged**: the root layout keeps the splash up until fonts and the database are ready (or the database errors), then hides it. This feature does not change that logic or the routes.
- **Docs**: the design system doc describes the splash as built (colours, mark size, light and dark, hand-over) in the same change. The roadmap map's feature 7 status is updated.
- **Branch**: built on its own branch from `main`, per the process rules.
- **Checks before done**: typecheck, lint and the Jest suite pass.

## Testing Decisions

- **One seam: the app config.** A good test checks external behaviour: what the build will ship. It does not check how the config is produced.
- The test reads the app config and asserts: the `expo-splash-screen` entry exists; it sets a background colour for light and for dark; every image path it names exists on disk and is a valid PNG of the expected size.
- Not covered by automation, covered by the owner's phone check on a development build (Expo Go shows the wrong splash): the splash matches the approved frame on iOS and Android, in light and dark, and hands over to Welcome on a fresh install and to Today after, with no white flash and no stuck splash. The checklist is in ticket 04.
- **Prior art**: pure config and token tests such as the colour contrast test in the theme folder, which lists values and fails when one drops below its floor.

## Out of Scope

- Store screenshots, the Play feature graphic and the listing text (Phase 5, store listings).
- Any change to the app icon, which is done.
- An animated or in-app JS splash (a screen drawn after the native one).
- Changes to the root layout's hide logic, routes or onboarding.
- A new setting for the splash.

## Further Notes

- This is the last Phase 4 feature. Phase 4's gate (install to first logged set in under 3 minutes) is checked by the owner after it, per the map.
- The owner phone checks for features 2 to 6 are still pending, so they can run together with this one.
- Ticket 02 is resolved: ticket 01's design was approved and the splash is built.
