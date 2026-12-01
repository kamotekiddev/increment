# 03: Live workout: set row and Rest timer labels

**What to build:** In the live workout a screen reader user hears what each set records. Pure label builders (seam B), next to the existing workout text modules, produce the done check's label ("Set 2, 60 kg, 8 reps, done"; with empty fields only the set number; current set announced as current), the weight and reps field names ("Set 2 weight", "Set 2 reps") and the Rest timer label (time left, without a new announcement every second). Units follow what the lifter chose and typed. The Rest timer's Skip and adjust buttons have names. Gaps in the ticket 01 list for the live workout are fixed here, including 44 pt targets.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Set row label tests: filled, empty, current, done, kg and lb, singular and plural reps
- [ ] Weight and reps fields say which set and which field they are
- [ ] The Rest timer reads time left and does not announce each second
- [ ] Rest timer buttons are named and at least 44 pt
- [ ] Ticket 01's live workout gaps are fixed
- [ ] Lint, typecheck and tests pass

## Comments
