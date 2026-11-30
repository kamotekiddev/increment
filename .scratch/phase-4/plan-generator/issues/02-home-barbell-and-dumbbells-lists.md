# 02: Home barbell and Dumbbells lists

**What to build:** The 14 hand-written exercise lists for Home gym with a barbell and Dumbbells only (7 routine types × 2 levels), so those two Equipment answers change the plan. Home barbell may use barbell, ez bar, dumbbell, kettlebell and bodyweight exercises (no machines or cables); Dumbbells only may use dumbbell, kettlebell and bodyweight. Each list has 5 library exercises and its first 4 are the Just starting list. The owner reviews the lists (product rule 8). See `../spec.md`.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] A draft with Home gym with a barbell (and no richer option) gives barbell-level lists; Dumbbells only gives dumbbell-level lists; the richest ticked option still wins.
- [x] Invariants over these 14 lists: every name is a seeded, non-custom library exercise, its equipment is allowed at its level, 5 entries, no repeats.
- [ ] The lists keep each routine type's muscles (Upper, Lower, Full body A and B, Push, Pull, Legs) sensible; the owner has reviewed them.
- [x] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments

Implemented in `src/onboarding/planLists/homeBarbell.ts` and `dumbbells.ts`. Lists for owner review (first 4 are Just starting; the 5th is added for Some experience and up):

Home barbell
- Full body A: Barbell Squat, Barbell Bench Press - Medium Grip, Bent Over Barbell Row, Barbell Shoulder Press, Barbell Curl
- Full body B: Romanian Deadlift, Incline Dumbbell Press, One-Arm Dumbbell Row, Goblet Squat, EZ-Bar Skullcrusher
- Upper: Barbell Bench Press - Medium Grip, Bent Over Barbell Row, Barbell Shoulder Press, Barbell Curl, EZ-Bar Skullcrusher
- Lower: Barbell Squat, Romanian Deadlift, Barbell Hip Thrust, Barbell Lunge, Standing Barbell Calf Raise
- Push: Barbell Bench Press - Medium Grip, Barbell Shoulder Press, Incline Dumbbell Press, Side Lateral Raise, EZ-Bar Skullcrusher
- Pull: Bent Over Barbell Row, One-Arm Dumbbell Row, Reverse Flyes, Barbell Curl, Hammer Curls
- Legs: Barbell Squat, Romanian Deadlift, Barbell Walking Lunge, Standing Barbell Calf Raise, Barbell Glute Bridge

Dumbbells only
- Full body A: Goblet Squat, Dumbbell Bench Press, Bent Over Two-Dumbbell Row, Dumbbell Shoulder Press, Dumbbell Bicep Curl
- Full body B: Stiff-Legged Dumbbell Deadlift, Incline Dumbbell Press, One-Arm Dumbbell Row, Dumbbell Lunges, Standing Dumbbell Triceps Extension
- Upper: Dumbbell Bench Press, One-Arm Dumbbell Row, Dumbbell Shoulder Press, Dumbbell Bicep Curl, Standing Dumbbell Triceps Extension
- Lower: Goblet Squat, Stiff-Legged Dumbbell Deadlift, Dumbbell Lunges, Standing Dumbbell Calf Raise, Single Leg Glute Bridge
- Push: Dumbbell Bench Press, Dumbbell Shoulder Press, Incline Dumbbell Press, Side Lateral Raise, Standing Dumbbell Triceps Extension
- Pull: Bent Over Two-Dumbbell Row, One-Arm Dumbbell Row, Reverse Flyes, Dumbbell Bicep Curl, Hammer Curls
- Legs: Dumbbell Squat, Stiff-Legged Dumbbell Deadlift, Dumbbell Rear Lunge, Dumbbell Step Ups, Standing Dumbbell Calf Raise

Notes: no pull-ups or dips (they need a bar or bench the level may lack). Lower and Legs overlap by design, as at Full gym.
