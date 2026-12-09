# Dark mode

Status: ready-for-agent

Phase 4, feature 8. Built on `feat/dark-mode` from `main`. Grilled 2026-12-09. The design canvas already holds the dark set (the `…Dark` frames and `DarkColours`); it is the source of truth.

## Problem Statement

A lifter who trains in a dim gym, or whose phone is in dark mode, gets a bright white app. The design canvas already draws every screen in dark, but the app does not match it: the dark palette in code was a derived proposal that differs from the canvas, and there is no way for the lifter to choose a theme that differs from the phone. Training happens in different light than the rest of the day, so a lifter may want dark in the gym and light elsewhere without changing the whole phone.

## Solution

Every screen follows a dark palette that matches the canvas `DarkColours` frame. By default the app follows the phone's light or dark setting. Settings gets a new **Appearance** section, under Units, with a wide `System | Light | Dark` control. The choice applies at once, is remembered on the device, and wins over the phone. The native parts the app does not draw (status bar, keyboard, system alerts, share sheet) follow the choice too. The splash still follows the phone, because the phone draws it before the app runs. The exported PDF report stays light.

## User Stories

1. As a lifter whose phone is in dark mode, I want Increment to open in dark, so that I am not hit by a bright screen at night.
2. As a lifter whose phone is in light mode, I want Increment to stay light, so that nothing changes for me.
3. As a lifter who never opens Appearance, I want the app to keep following my phone, so that I have nothing to set up.
4. As a lifter training in a dim gym, I want to force Dark while my phone is light, so that my screen does not glare.
5. As a lifter who likes a light app, I want to force Light while my phone is dark, so that Increment reads the way I prefer.
6. As a lifter, I want an Appearance section in Settings under Units, so that I find it where I look for display choices.
7. As a lifter, I want a `System | Light | Dark` control that spans the row, so that all three options are visible and easy to hit.
8. As a lifter, I want the selected option shown as an accent pill, so that the current choice is obvious, as in the Weights control.
9. As a lifter, I want the whole screen to re-color the moment I tap an option, so that I see the result without leaving Settings.
10. As a lifter, I want a note under the card that changes with my choice ("System follows your phone's light or dark setting.", "Always light, whatever your phone is set to.", "Always dark, whatever your phone is set to."), so that I understand what each option does.
11. As a lifter, I want my choice remembered after I close the app, so that I set it once.
12. As a lifter, I want the app to open in my chosen theme from the first frame, so that I never see the wrong theme flash while it loads.
13. As a lifter who switches phone to dark while the app is on System, I want the app to follow without a restart, so that the two stay in step.
14. As a lifter who chose Dark, I want my phone's theme changes to be ignored, so that my choice stays.
15. As a lifter, I want cards to look lifted by being lighter, not by shadow, so that dark screens match the canvas.
16. As a lifter, I want text and icons to stay readable in dark, so that I can read sets and targets at a glance mid-workout.
17. As a lifter, I want the Today deck, the Live workout, the Rest timer and the Offer screens to look as drawn in dark, so that the core loop is consistent.
18. As a lifter, I want Progress, its chart and All records to be readable in dark, so that my history is clear at night.
19. As a lifter, I want Routines, Library, exercise screens and sheets to follow the theme, so that no screen is left bright.
20. As a lifter, I want onboarding screens to follow the theme, so that my first minute matches my phone.
21. As a lifter, I want the Paywall, Pro unlocked and the backup, restore and export screens to follow the theme, so that nothing feels unfinished.
22. As a lifter, I want the status bar text and icons to switch with the theme, so that the clock and battery stay readable.
23. As a lifter, I want the keyboard, system alerts and share sheet to match my chosen theme, so that they do not clash with the app.
24. As a lifter, I want the dimmed backdrop behind a bottom sheet to work on dark, so that sheets still separate from the screen.
25. As a lifter, I want destructive actions to stay clearly red in dark, so that Delete and Restore are still recognisable.
26. As a lifter, I want a lifter with large text sizes to see the same layout in dark, so that the theme never changes how things fit.
27. As a lifter, I want the exported PDF report to stay light, so that it prints and shares as before.
28. As a lifter, I want the app icon unchanged, so that my home screen stays the same.
29. As a lifter who picks Dark on a light phone, I accept a one-second splash in the phone's theme before the app opens, because the phone draws it.
30. As a lifter, I want Appearance to stay on this phone and not travel in a backup, so that a restore on a new phone does not force a theme I picked for the old one.
31. As a lifter who restores a backup, I want my Appearance on the new phone to start at System, so that it fits the new phone.
32. As a lifter, I want a stored Appearance I cannot read (an old or damaged value) to fall back to System, so that the app never opens broken.
33. As a lifter using a screen reader, I want the three options to be a radio group with a spoken label, so that I can change Appearance without sight.
34. As a lifter with a phone that does not report a theme, I want Light, so that the app has a sensible default.
35. As the owner, I want the dark colours in code to equal the canvas `DarkColours` values, so that the app matches the approved design.
36. As the owner, I want a failing contrast pair reported to me, not silently changed, so that I decide how to fix a design value.
37. As the owner, I want the canvas `Settings` and `SettingsDark` frames to show the Appearance section, so that the design artifact matches the app.
38. As the owner, I want `docs/design-system.md` and `docs/screens.md` to stop saying the dark theme is proposed or that there is no Appearance row, so that the docs are true.

## Implementation Decisions

- **Palette.** The canvas `DarkColours` frame replaces the proposed dark set. Light stays as it is. The dark set keeps the same keys as the light set (a type enforces it) and adds tokens for the roles the canvas names that the code lacks: Hairline, Selected segment, Control and Track. Those roles get light values too, from the canvas "Light (current)" column, so both palettes stay complete. Values come from the canvas, not from this spec. Where a canvas dark value fails a contrast check, it is reported to the owner and left until they decide.
- **Splash.** The splash background and mark keep their own colours (`SplashDark` frame, `app.json`). They are not the dark accent tint of the palette, and the canvas accent tint in dark differs from the splash background on purpose.
- **Appearance setting.** One value, `system` | `light` | `dark`, stored under a key in the local key/value `settings` table. No schema change, no migration. A missing or unreadable value means System. It is excluded from the backup, so there is no backup format bump and no import path.
- **Appearance store.** A small shared store built like the unit store: holds the current value, `load()` reads it from the database once migrations have run, `setAppearance()` saves it and notifies readers. It loads in the root layout with the other startup reads, before any screen renders and while the splash is held, so the first frame is already in the right theme.
- **Resolving the scheme.** One pure rule turns the saved Appearance and the phone's scheme into light or dark: System uses the phone's scheme (Light if the phone reports none); Light and Dark ignore the phone. The palette hook uses it.
- **Native chrome.** On every change the app tells React Native which scheme to use (`Appearance.setColorScheme`: `light`, `dark`, or `null` for System), so the status bar, keyboard, system alerts and share sheet follow the choice. `userInterfaceStyle` stays `automatic` in `app.json`, which is what makes this work. The Expo docs for the installed SDK are checked before wiring this.
- **Palette hook.** `useColors()` keeps its signature, so no screen changes. It reads the resolved scheme from the appearance store plus the phone's scheme, and re-renders on either change.
- **Appearance section UI.** A new section under Units with a wide `System | Light | Dark` segmented control (existing `Segmented`, `wide`, track `sunk`, selected option an accent pill), as in the canvas segmented controls. The note under the card changes with the selected option. Applies immediately, no confirmation sheet. The control is a radio group with an accessibility label. The section heading uses the same muted style as the other sections.
- **PDF report.** `reportBuild` keeps using the light palette only.
- **Design canvas.** `Settings` and `SettingsDark` get the Appearance section; the `DarkColours` sentence "The app follows the phone's dark theme setting" is reworded to cover the override.
- **Docs.** `docs/design-system.md` drops "proposed, owner to confirm", states the canvas as the source, and notes the splash limit. `docs/screens.md` replaces "no Appearance row until a dark theme exists" with the new section. The Phase 4 map gets feature 8. The glossary gets an **Appearance** entry.
- **Roadmap.** Phase 4 feature 8, a polish item. The uncommitted dark-mode files in the working tree carry over to `feat/dark-mode`, then the palette is reworked to the canvas values.

## Testing Decisions

- A good test checks what the lifter sees or gets (the palette a screen receives, the value that is remembered), not how a module is built inside.
- **Token contrast** (existing `src/theme/contrast.test.ts`): every text and icon pair passes in both palettes, with the canvas values and new roles; `darkColors` has the same keys as `lightColors`.
- **Palette hook** (existing `src/theme/useColors.test.ts`): given a saved Appearance and a phone scheme, the right palette comes back, including a phone with no scheme.
- **Appearance store** (new, modelled on `src/settings/unitStore.test.ts` and `workoutStore.test.ts` with `createTestDb`):
  - a new database gives `system`;
  - `setAppearance("dark")`, reopen the database, `load()` gives `dark`;
  - subscribers are told of each change;
  - a stored `"banana"` falls back to `system`.
- **Resolve rule** (pure, same seam as the store): `(system, dark)` gives dark; `(system, light)` gives light; `(system, none)` gives light; `(light, dark)` gives light; `(dark, none)` gives dark.
- **Backup** (existing backup tests): a backup does not contain Appearance, and a restore leaves Appearance as it was on the phone.
- **Not automated:** the look of the Appearance row, native chrome following the choice, and the splash mismatch. The owner checks these on both phones (iOS and Android), light and dark, with large text.
- Before done: `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Out of Scope

- Changing the splash, the app icon or their colours, and making the splash follow the in-app choice (the phone draws it first).
- Putting Appearance in the backup, or any migration or backup format bump.
- Per-screen or scheduled themes (for example dark only during a workout or at night).
- Any new colours beyond the canvas `DarkColours` frame and its missing-role tokens; changes to the light palette.
- A dark PDF report or dark export.
- New dark frames for the canvas other than adding Appearance to `Settings` and `SettingsDark` (the rest of the dark set already exists).
- Accent colour options (the canvas lists others; not built).

## Further Notes

- The canvas dark accent tint (`#183322`) differs from the splash dark background (`#10291A`); both are approved and stay as they are.
- Phone check by the owner after build: a light phone with Dark chosen and a dark phone with Light chosen, on both iOS and Android; the status bar, keyboard and an alert in each; the chart; large text.
- The uncommitted dark-mode work on `main` (palette, hook, contrast test, hook test, docs edit) was a proposal; it is reworked on `feat/dark-mode` to the canvas values.
