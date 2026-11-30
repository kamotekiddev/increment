# 04: Equipment screen

**What to build:** The Equipment question (`OnbEquipment`): Full gym, Home gym with a barbell, Dumbbells only and Bodyweight only as multi-select cards with checkboxes. It opens with Full gym ticked; the lifter may untick everything and still continue (an empty set is treated as Full gym later, by feature 3). Continue opens Units; Back, Android back and Skip behave as on the other questions. See `../spec.md`.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] The screen opens with only Full gym ticked, and any combination of options can be ticked.
- [ ] With nothing ticked, Continue still works and the draft keeps the empty set.
- [ ] The ticked options are kept when going Back and forward.
- [ ] The screen matches the canvas in light and dark, with 44 pt targets and checked state announced to a screen reader.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
