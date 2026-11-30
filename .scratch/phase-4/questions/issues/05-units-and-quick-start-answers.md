# 05: Units, and Quick start shows your answers

**What to build:** The Units question (`OnbUnits`): Kilograms and Pounds as two large squares with their plate sizes (20 kg plates, 45 lb plates), kilograms preselected. Continue opens Quick start (temporary; feature 3 points it at Your plan). Quick start now reads the draft: the kg / lb choice starts on the draft's unit, and the four rows show the lifter's answers without the "Default" tag once they came through Units' Continue (a draft cleared by Skip keeps the tags). The rows get chevrons and open their question, Continue then follows the normal order back to Quick start, and "Answer the questions instead" is shown and opens Goal. Start training passes the chosen unit to `finishQuickStart` and still creates the one hard-coded Starter plan, so a lifter who picked pounds sees pounds in the first workout. See `../spec.md`.

**Blocked by:** 01, 03, 04

**Status:** ready-for-agent

- [ ] Units opens on Kilograms; picking Pounds and continuing opens Quick start with Pounds selected.
- [ ] Start training saves lb when Pounds was picked on Units, and kg otherwise; the plan is the same as before.
- [ ] Quick start shows the lifter's answers without "Default" tags after the questions, and with the tags after Skip.
- [ ] Tapping a row opens its question; "Answer the questions instead" opens Goal with the defaults preselected.
- [ ] Nothing is written before Start training.
- [ ] Units matches the canvas in light and dark, with 44 pt targets and selected state announced to a screen reader.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
