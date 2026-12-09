# 06: Docs and phone check

**What to build:** Docs first (agent): `docs/screens.md` rows for Goal, Experience, Schedule, Equipment and Units and the changed Welcome and Quick start rows (Get started opens Goal); `docs/architecture.md` (the draft and where it lives); `docs/decisions.md` (the Schedule rules, Skip discards answers, the draft is memory only, the two temporary stand-ins: Units opens Quick start and the plan is still hard-coded); `.scratch/phase-4/map.md` status. Then the owner checks feature 2 on an iOS and an Android phone with a development build and records the result under Comments. See `../spec.md`.

**Blocked by:** 01, 02, 03, 04, 05

**Status:** ready-for-human

- [x] Docs updated as listed above.
- [ ] Get started walks Goal, Experience, Schedule, Equipment and Units to Quick start, and Start training opens Today with both routines.
- [ ] Back and Android back keep answers at every step; Back on Goal returns to Welcome.
- [ ] Skip at each step opens Quick start with the "Default" tags.
- [ ] Killing the app on a question and reopening starts at Welcome with nothing saved.
- [ ] Pounds picked on Units shows pounds in the first workout.
- [ ] Schedule: counts, day ticks and the 2 to 6 limits behave as in the spec, and the hint matches the split.
- [ ] The screens look right in light and dark.

## Comments

Docs done by the agent (architecture, decisions, screens, map). The phone checklist above is the owner's: run it on iOS and Android with a development build and record the result here.

## Comments
- 2026-12-09, simulator pass (not a phone check, boxes left for the owner): see `.scratch/phase-4/simulator-check-2026-12-09.md` for what passed and what still needs a phone.
