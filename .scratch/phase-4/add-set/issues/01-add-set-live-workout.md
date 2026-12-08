# 01: Add set in the live workout

**What to build:** an "+ Add set" button under the set list of the exercise on screen in the Live workout (as on the canvas frame `Workout`). Tapping it appends a set to this workout only, copying the previous set's weight and reps, not done. The routine's planned set count never changes. The new set behaves like any other: it can be typed into, marked done, and follows the "rows below an edited row" rule. A lifter who has no set yet on an exercise (not possible today) is out of scope. Owner decision 2026-12-08, recorded in `docs/decisions.md`.

The count text ("x of y sets"), the exercise's progress segment, the screen-reader labels and the Finish check all count the added set. Backup and restore already store any number of sets per exercise.

Update the product rule that says "The set count is fixed to the plan: no Add set and no remove control" and the Live workout entry in `docs/screens.md`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] "+ Add set" is a text-labelled add row at the end of the set list, with a drawn + icon, and its content description says "Add set".
- [ ] Tapping it adds a set copying the previous set's weight and reps (not done, not edited) and it survives leaving and resuming the workout.
- [ ] The routine's planned sets stay the same; the next workout of the routine still starts with the planned count.
- [ ] "x of y sets", the segment bar and the Finish check count the added set.
- [ ] Pure-logic tests cover the new row's values and the counts (no UI snapshot tests).
- [ ] `docs/product.md` and `docs/screens.md` describe Add set; the "no Add set" rule is removed.
- [ ] Typecheck, lint and tests pass.
