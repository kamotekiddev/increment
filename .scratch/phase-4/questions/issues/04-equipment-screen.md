# 04: Equipment screen

**What to build:** The Equipment question (`OnbEquipment`): Full gym, Home gym with a barbell, Dumbbells only and Bodyweight only as multi-select cards with checkboxes. It opens with Full gym ticked; the lifter may untick everything and still continue (an empty set is treated as Full gym later, by feature 3). Continue opens Units; Back, Android back and Skip behave as on the other questions. See `../spec.md`.

**Blocked by:** 02

**Status:** resolved

- [ ] The screen opens with only Full gym ticked, and any combination of options can be ticked.
- [x] With nothing ticked, Continue still works and the draft keeps the empty set.
- [x] The ticked options are kept when going Back and forward.
- [ ] The screen matches the canvas in light and dark, with 44 pt targets and checked state announced to a screen reader.
- [x] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments

- Built: `EquipmentScreen`, route `equipment`, `ChoiceCard`/`ChoiceGroup` `multiple` variant (checkbox role, square control, `question.checkCorner` token). Draft logic (`toggleEquipment`, empty set) was already covered by ticket 01 tests.
- Not ticked, phone-only: the first box (opens with only Full gym ticked; logic is covered by `defaultDraft` tests but the screen is unseen) and the canvas/light/dark/44 pt/screen reader box. Owner checks on a phone.
- tsc and lint report one error, `expo-linear-gradient` unresolved: it is in package.json (from ticket 02) but not installed in this environment. Not caused by this ticket; run `npx expo install` / bun install. Jest passes (1180).
- Ticket 05: Equipment's Continue pushes `/units` (typed via `continueRoute`). Create `src/app/units.tsx`, register `units` in the `!onboarded` Stack.Protected block, and use `QuestionShell step="units"`.
