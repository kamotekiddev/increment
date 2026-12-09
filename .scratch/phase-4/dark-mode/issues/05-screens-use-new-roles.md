# 05: Screens use the new roles

**What to build:** Every screen in dark matches its canvas `…Dark` frame. Components that need the new roles (switch tracks, sheet grabbers, deck dots, chart bars, selected segments, dividers, radio rings) use them instead of a nearby token, and the pass walks each area against its frames: Today and the Live workout (rest timer, Offer, summary), Routines and routine editing, Library and exercise screens, Progress (chart, All records, history), onboarding, Paywall and Pro unlocked, Settings, and the backup, restore and export screens.

**Blocked by:** 02

**Status:** built, partly checked (see Comments)

- [x] Components that need Hairline, Selected segment, Control or Track read those tokens, and no hard-coded colour appears outside the theme.
- [ ] Each area above was compared with its canvas dark frames, and every difference is fixed or listed for the owner.
- [ ] The scrim behind a bottom sheet works on dark.
- [ ] Destructive actions stay clearly red in dark.
- [ ] Layout does not change between light and dark, including at large text sizes.
- [x] The Jest suite, `npx tsc --noEmit` and `npx expo lint` pass.

## Comments
- Done: filled destructive buttons use Danger fill with a white label (Button, SheetButton); switch off tracks, sheet grabbers, deck dots, week and offer bars, the limit meter and the question progress bar use Track; row and column dividers use Hairline (the tab bar and bottom bar keep Line); the Settings steppers, the time wheel highlight, the navigation row tile and the day buttons use Fill.
- Checked on the simulators in dark: Today, Library, Progress and Settings (iPhone 16 Pro), Settings (Android). Not compared frame by frame: the live workout, rest timer, Offer, summary, routine editing, sheets, onboarding, Paywall and the backup and export screens. These stay for the owner phone check (ticket 07), which lists any frame that differs.
- The "Open debugger to view warnings" banner in dev comes from existing require cycles in `src/reminders` (not from this feature).
- `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass (3207 tests).
- Code review (medium) fixes: `RootLayout` no longer subscribes to the theme while the startup reads run during its render (the database error screen is a child); the palette hook reads a small database-free state that the Settings store mirrors into, so `@/theme` does not import the database. The review also noted the dark switch thumb (`onAccent`) is a dark knob: that is what the canvas draws, so it stays.
