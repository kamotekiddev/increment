# 05: Screens use the new roles

**What to build:** Every screen in dark matches its canvas `…Dark` frame. Components that need the new roles (switch tracks, sheet grabbers, deck dots, chart bars, selected segments, dividers, radio rings) use them instead of a nearby token, and the pass walks each area against its frames: Today and the Live workout (rest timer, Offer, summary), Routines and routine editing, Library and exercise screens, Progress (chart, All records, history), onboarding, Paywall and Pro unlocked, Settings, and the backup, restore and export screens.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Components that need Hairline, Selected segment, Control or Track read those tokens, and no hard-coded colour appears outside the theme.
- [ ] Each area above was compared with its canvas dark frames, and every difference is fixed or listed for the owner.
- [ ] The scrim behind a bottom sheet works on dark.
- [ ] Destructive actions stay clearly red in dark.
- [ ] Layout does not change between light and dark, including at large text sizes.
- [ ] The Jest suite, `npx tsc --noEmit` and `npx expo lint` pass.
