# 03: Bodyweight lists

**What to build:** The 7 hand-written lists for Bodyweight only, so that answer changes the plan. Only bodyweight-equipment library exercises are allowed. The library has no bodyweight row, lunge or calf raise, so the Pull and Legs lists are thin: draft them from what exists (pull-ups, chin-ups, hyperextensions, squat, glute bridges, core work) and flag the gaps to the owner, who decides whether to accept them or add library entries (rule 8). Each list has 5 exercises and its first 4 are the Just starting list. See `../spec.md`.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A draft with only Bodyweight only ticked gives bodyweight lists.
- [ ] Invariants over these 7 lists: every name is a seeded, non-custom library exercise with bodyweight equipment, 5 entries, no repeats.
- [ ] The gaps in Pull and Legs are written down for the owner and the owner has reviewed the lists.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
