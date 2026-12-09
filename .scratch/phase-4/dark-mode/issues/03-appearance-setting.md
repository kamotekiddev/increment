# 03: Appearance setting: store, resolve rule, native chrome

**What to build:** A saved Appearance choice (`system`, `light` or `dark`) that decides which palette the whole app uses. It is stored on the phone, loaded at startup before any screen renders (so the first frame has the right theme), and left out of the backup. `useColors()` follows it. System follows the phone's scheme, and a phone with no scheme gives light. The status bar, keyboard and system alerts follow the choice too. There is no screen for it yet.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] A new database gives `system`.
- [ ] Saving `dark`, reopening the database and loading gives `dark`.
- [ ] A stored unreadable value falls back to `system`.
- [ ] The resolve rule: `(system, dark)` gives dark, `(system, light)` gives light, `(system, none)` gives light, `(light, dark)` gives light, `(dark, none)` gives dark.
- [ ] `useColors()` returns the right palette for each saved choice and phone scheme.
- [ ] Subscribers are told when the choice changes, and the native scheme follows it.
- [ ] A backup does not contain Appearance, and a restore leaves it as it was.
- [ ] No schema change and no backup format bump.
- [ ] The Expo docs for the installed SDK were checked before wiring the native scheme.
