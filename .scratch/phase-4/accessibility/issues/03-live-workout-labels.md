# 03: Live workout: set row and Rest timer labels

**What to build:** In the live workout a screen reader user hears what each set records. Pure label builders (seam B), next to the existing workout text modules, produce the done check's label ("Set 2, 60 kg, 8 reps, done"; with empty fields only the set number; current set announced as current), the weight and reps field names ("Set 2 weight", "Set 2 reps") and the Rest timer label (time left, without a new announcement every second). Units follow what the lifter chose and typed. The Rest timer's Skip and adjust buttons have names. Gaps in the ticket 01 list for the live workout are fixed here, including 44 pt targets.

**Blocked by:** 01

**Status:** resolved

- [x] Set row label tests: filled, empty, current, done, kg and lb, singular and plural reps
- [x] Weight and reps fields say which set and which field they are
- [x] The Rest timer reads time left and does not announce each second
- [x] Rest timer buttons are named and at least 44 pt
- [x] Ticket 01's live workout gaps are fixed
- [x] Lint, typecheck and tests pass

## Comments

Done: `src/workout/a11yLabels.ts` (tested) feeds the done check ("Set 2, current, 60 kg, 8 reps, done", hint "Enter a weight first" when blocked), the field names (weight adds its unit), the Rest timer (stable label "Rest timer", time left as `accessibilityValue`, read on focus) and the header title (`titleLabel`, whole minutes). The stray "current" label on the non-accessible row View is gone. Touch targets were already 44 or more; no change. Whether VoiceOver or TalkBack re-reads the timer value per tick goes to the phone check.
