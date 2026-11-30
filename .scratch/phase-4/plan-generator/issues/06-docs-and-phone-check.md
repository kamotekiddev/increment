# 06: Docs and phone check

**What to build:** The docs describe the built feature, and the owner checks it on phones. Update `docs/screens.md` (Your plan built, Quick start's plan rows follow the answers, Units' Continue opens Your plan), `docs/architecture.md` (the generator, the lists, the generalised finish call), `docs/decisions.md` (day assignment, equipment levels and richest wins, the experience rule, "I'll build my own routines", the Reminders stand-in) and `.scratch/phase-4/map.md` (feature 3 status and the open canvas notes). Add `docs/product.md` changes if the onboarding line moves. See `../spec.md`.

**Blocked by:** 02, 03, 04, 05

**Status:** resolved

- [x] The docs above match the build and the spec's frame conflicts (6 exercises, "Upper, Lower", the equipment chip) are listed for the owner's canvas update.
- [x] A search finds no doc still saying Units' Continue opens Quick start or that the plan is the same whatever the answers.
- [ ] The owner checks on an iOS and an Android phone: Get started through Your plan for 2, 3, 4 and 5 days, each equipment level, Back and Android back, Skip, Quick start after a changed row, Start training, "I'll build my own routines", killing the app mid-flow, light and dark, kg and lb. (left unticked for the owner)
- [x] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments

Docs done (2026-11-30): `docs/screens.md`, `docs/architecture.md`, `docs/decisions.md` and `.scratch/phase-4/map.md` describe the build; `docs/product.md` and `GLOSSARY.md` needed no change. The stale statements (Units' Continue opens Quick start, the plan is the same whatever the answers, `finishQuickStart`, `QUICK_START_PLAN`) are fixed; the ticket files and spec keep them as history. The canvas conflicts are listed in the map under feature 3. **The phone check (box 3) is the owner's and stays unticked**; Status is resolved for the docs part only. The unticked boxes in tickets 02 to 05 (list review, Bodyweight gaps, screen and flow checks) are also owner checks.
