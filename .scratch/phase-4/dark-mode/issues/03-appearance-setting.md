# 03: Appearance setting: store, resolve rule, native chrome

**What to build:** A saved Appearance choice (`system`, `light` or `dark`) that decides which palette the whole app uses. It is stored on the phone, loaded at startup before any screen renders (so the first frame has the right theme), and left out of the backup. `useColors()` follows it. System follows the phone's scheme, and a phone with no scheme gives light. The status bar, keyboard and system alerts follow the choice too. There is no screen for it yet.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] A new database gives `system`.
- [x] Saving `dark`, reopening the database and loading gives `dark`.
- [x] A stored unreadable value falls back to `system`.
- [x] The resolve rule: `(system, dark)` gives dark, `(system, light)` gives light, `(system, none)` gives light, `(light, dark)` gives light, `(dark, none)` gives dark.
- [x] `useColors()` returns the right palette for each saved choice and phone scheme.
- [x] Subscribers are told when the choice changes, and the native scheme follows it.
- [x] A backup does not contain Appearance, and a restore leaves it as it was.
- [x] No schema change and no backup format bump.
- [x] The Expo docs for the installed SDK were checked before wiring the native scheme.

## Comments
- Built on `feat/dark-mode`. In React Native 0.88 the reset value for `Appearance.setColorScheme` is `'auto'` (not `null`). Delete all data leaves Appearance on purpose (it clears only its listed keys), and a test says so. Checking the status bar, keyboard and an alert on the simulators needs the Settings control, so it is done in ticket 04.
