# 02: Home barbell and Dumbbells lists

**What to build:** The 14 hand-written exercise lists for Home gym with a barbell and Dumbbells only (7 routine types × 2 levels), so those two Equipment answers change the plan. Home barbell may use barbell, ez bar, dumbbell, kettlebell and bodyweight exercises (no machines or cables); Dumbbells only may use dumbbell, kettlebell and bodyweight. Each list has 5 library exercises and its first 4 are the Just starting list. The owner reviews the lists (product rule 8). See `../spec.md`.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A draft with Home gym with a barbell (and no richer option) gives barbell-level lists; Dumbbells only gives dumbbell-level lists; the richest ticked option still wins.
- [ ] Invariants over these 14 lists: every name is a seeded, non-custom library exercise, its equipment is allowed at its level, 5 entries, no repeats.
- [ ] The lists keep each routine type's muscles (Upper, Lower, Full body A and B, Push, Pull, Legs) sensible; the owner has reviewed them.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
