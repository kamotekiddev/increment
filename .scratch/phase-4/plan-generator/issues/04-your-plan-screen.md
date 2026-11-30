# 04: Your plan screen and Start training

**What to build:** Units' Continue opens Your plan (frame `OnbPlan`): a check badge, "Your plan is ready", a line such as "An Upper/Lower split, 2 days a week.", chips repeating the answers (Goal, Experience, "N days", the equipment level the plan used, unit), a card of routine rows (the routine's days, name, a muscles line, "N exercises"; no chevron), an info note, a pinned Start training and the "I'll build my own routines" link (wired in ticket 05). Start training creates the plan, saves the unit, marks onboarded and opens Today with the routines on the week strip (temporary: feature 4 puts the Reminders step in between). Units' Continue also marks the draft answered. Back and Android back return to Units with the draft kept. A question opened from a Quick start row still returns to that Quick start on Continue. The screen sits outside the tabs with no progress bar, is correct in light and dark, and has 44 pt targets and labels. Nothing is saved before Start training; killing the app restarts at Welcome. Check the info note's wording against how the first workout's Target behaves before keeping the frame's copy. See `../spec.md`.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Get started, five answers, Continue shows a plan matching the answers (for example 2 days gives Upper and Lower, a split line and chips that read the draft).
- [ ] Start training creates the routines, unit and onboarded flag once (a double tap adds nothing) and opens Today.
- [ ] Back and Android back go to Units with answers kept; the tab bar and in-progress bar are hidden.
- [ ] A question opened from a Quick start row returns to that Quick start, not to a second plan screen.
- [x] Row, chip and button text is built from the plan and the draft by pure functions with tests; styles use design tokens.
- [x] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments

Implementation (2026-11-30): screen `src/onboarding/YourPlanScreen.tsx` on route `/your-plan` (root stack, unauthenticated side, so no tab bar or in-progress bar); text in `yourPlanText.ts` (tested); Units' Continue goes through `continueNav` in `questionFlow.ts` (Your plan, or `dismissTo` the Quick start already in the stack). The first three boxes (and the second to fourth hand checks: flow, double tap, Back, Android back, Quick start return, light/dark) are phone-only and left unticked; Jest covers the pure parts and the nav rule only. "I'll build my own routines" is rendered and tappable via an `onBuildOwn` prop whose default `buildOwnRoutines` is an empty function for ticket 05 to fill.

Info note check: the frame's "Starting weights are light on purpose..." is wrong. The plan stores no weights, and a first workout has no Target (`nextTarget` gives null: blank weight, reps at the bottom of the rep range); the first workout's own sets become a silent baseline Target. So nothing is "light on purpose". Copy used: "Pick your own starting weights. Log your first workout and Increment will tell you when to add more."
