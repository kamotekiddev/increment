# 03: Bodyweight lists

**What to build:** The 7 hand-written lists for Bodyweight only, so that answer changes the plan. Only bodyweight-equipment library exercises are allowed. The library has no bodyweight row, lunge or calf raise, so the Pull and Legs lists are thin: draft them from what exists (pull-ups, chin-ups, hyperextensions, squat, glute bridges, core work) and flag the gaps to the owner, who decides whether to accept them or add library entries (rule 8). Each list has 5 exercises and its first 4 are the Just starting list. See `../spec.md`.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] A draft with only Bodyweight only ticked gives bodyweight lists.
- [x] Invariants over these 7 lists: every name is a seeded, non-custom library exercise with bodyweight equipment, 5 entries, no repeats.
- [ ] The gaps in Pull and Legs are written down for the owner and the owner has reviewed the lists. (Gaps written below; owner review pending.)
- [x] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments

**For the owner (draft, not decided; product rule 8).** Lists are in `src/onboarding/planLists/bodyweight.ts`. Weighted variants (Weighted Pullups, etc.) are excluded, since they need a load.

Library gaps: no bodyweight row, no lunge, no calf raise (only Glute Ham Raise touches calves).

Picks (first 4 per list are Just starting):
- Full body A: Bodyweight Squat, Pushups, Pullups, Single Leg Glute Bridge, Crunches
- Full body B: Butt Lift (Bridge), Incline Push-Up, Chin-Up, Dead Bug, Hyperextensions With No Hyperextension Bench
- Upper: Pushups, Pullups, Dips - Triceps Version, Chin-Up, Bench Dips
- Lower: Bodyweight Squat, Single Leg Glute Bridge, Hyperextensions, Glute Ham Raise, Butt Lift (Bridge)
- Push: Pushups, Dips - Triceps Version, Push-Ups With Feet Elevated, Push-Up Wide, Push-Ups - Close Triceps Position
- Pull (thin, padded): Pullups, Chin-Up, Hyperextensions, Dead Bug, Reverse Crunch. Only 2 real pulls exist, so the last 3 are back-extension and core filler.
- Legs (thin, padded): Bodyweight Squat, Single Leg Glute Bridge, Glute Ham Raise, Butt Lift (Bridge), Hyperextensions. One squat pattern, rest is glute/hamstring work.

Decision needed: accept as is, or add library entries (bodyweight row, lunge, calf raise) and revise Pull and Legs. Pull-ups and chin-ups also assume a bar.
