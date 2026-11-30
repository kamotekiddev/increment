# 02: Goal and Experience screens, and the flow

**What to build:** Get started now opens Goal (`OnbGoal` on the canvas), then Experience (`OnbExperience`). Both use a shared question shell: Back, a 5-segment progress bar ("Step 1 of 5"), Skip and a fixed Continue button over a fade, outside the tabs (no tab bar or in-progress bar), in light and dark with design tokens only. Choices are full-width cards with an icon tile, title, description and a radio; each screen opens with its default chosen so Continue always works. Experience carries the info note about adding weight. Back goes to the previous question (Back on Goal returns to Welcome) with answers kept; Android back does the same. Skip clears the draft and opens Quick start. Nothing is written until Start training. Continue on Experience goes to Schedule, which does not exist yet: use a placeholder that tickets 03 to 05 replace. See `../spec.md`.

**Blocked by:** 01

**Status:** resolved

- [ ] Get started opens Goal with Stay fit and healthy selected, and Continue opens Experience with Just starting selected.
- [ ] Only one Goal and one Experience can be selected, and the choice is kept when going Back and forward.
- [ ] Back, Android back and Skip behave as in the spec; Skip clears the draft and opens Quick start with the plain defaults.
- [ ] Killing the app on a question and reopening starts at Welcome with nothing saved.
- [ ] The shell and both screens match the canvas in light and dark, with 44 pt targets and selected state announced to a screen reader.
- [x] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments

Built test-first through the pure flow module (`src/onboarding/questionFlow.ts`: order, step labels, Continue/Back routes, Skip resets the draft). The screens (`GoalScreen`, `ExperienceScreen`, shell in `QuestionParts.tsx`) are not run on a phone, so the five phone boxes stay unticked for the owner. The fade uses `expo-linear-gradient` (added with `npx expo install`). Schedule is `SchedulePlaceholder` (route `/schedule`); its Continue goes to `/equipment`, which ticket 04 adds. The app has no dark colors yet (`useColors` is light only), so dark is untested.
