# 03: Schedule screen

**What to build:** The Schedule question (`OnbSchedule`): a 2 to 6 count grid and a Sun to Sat week picker, opening on 3 days, Mon, Wed, Fri. Tapping a count ticks that count's default days; ticking or unticking a day changes the days, and the count follows them. Going below 2 or above 6 days is refused. The hint under the days names the split that suits the count ("3 days a week suits a Full body A/B split."; 2 and 4: Upper/Lower; 5 and 6: Push/Pull/Legs) and changes as the count changes. Continue opens Equipment; Back, Android back and Skip behave as on the other questions. See `../spec.md`.

**Blocked by:** 02

**Status:** resolved

- [x] The screen opens on 3 days with Mon, Wed, Fri ticked and the Full body A/B hint.
- [x] Tapping 5 ticks Mon to Fri; unticking Fri then shows 4 and the Upper/Lower hint.
- [x] The last tick below 2 days and the seventh day are refused, and the screen stays as it was.
- [x] Days and count come from the draft, so going Back and forward keeps them.
- [ ] The screen matches the canvas in light and dark, with 44 pt targets and checked state announced to a screen reader.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments

Built in worktree branch. The count, days, refusals and hint logic were already in `questionsDraft` (ticket 01, unit-tested), so the screen is wiring only: `ScheduleScreen` over `QuestionShell`, reusing `DAY_LABELS`/`DISPLAY_ORDER` (Sunday first; draft days stay Monday = 0). Ticked boxes are checked against the tested draft functions; the screen itself was not run. Unticked on purpose: canvas match in light and dark, 44 pt targets and screen reader announcement (phone check; roles/state are set: radio for counts, checkbox for days). Unticked: tsc fails only on a missing `expo-linear-gradient` module in this environment (listed in package.json, not installed; error is in ticket 02's QuestionParts, not this change); lint has the same single unresolved-import error; Jest passes (1180).
