# 01: Generator core, Full gym lists, Quick start on the generator

**What to build:** The pure plan generator in the onboarding module: it takes a questions draft and returns a plan (routines with name, days bitmask, library exercise names in order, and one setup of sets, rep range and rest). It covers the split from the Schedule answer (2 and 4 days Upper/Lower, 3 days Full body A/B, 5 and 6 days Push/Pull/Legs), the routine on each ticked day by position (A, B, A; Upper, Lower, Upper, Lower; Push, Pull, Legs, Push, Pull, and so on), the Goal × Experience setup grid (Experienced +1 set; 4 exercises for Just starting, 5 for the rest), and the equipment rule (richest ticked option wins, none ticked means Full gym). The 7 Full gym lists are written here; the Full body A and B lists start with the Starter plan's 4 names in order. Until the other levels exist, every level falls back to the Full gym lists. The finish call takes a plan and the unit instead of reading the hard-coded Starter plan, and the Starter plan constant is deleted. Quick start's plan rows and Start training read the generator for the current draft, so skipping gives exactly today's plan and changing a row changes the plan. See `../spec.md`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `generatePlan(defaultDraft())` equals the current Starter plan exactly (names, order, days Mon+Fri and Wed, 3 sets, 10 to 15 reps, 60 s).
- [ ] 2, 3, 4, 5 and 6 days give the split, routine names and routine count in the spec; routines land on the ticked days by position, including Tue, Thu, Sat (A on Tue and Sat, B on Thu) and 5 days Mon to Fri (Push Mon and Thu, Pull Tue and Fri, Legs Wed).
- [ ] Each Goal gives its sets, rep range and rest, Experienced adds 1 set, Just starting gets 4 exercises per routine and the others 5 (the first 4 are the same list).
- [ ] No plan has more routines than the free routine limit constant (the test reads the constant, no typed 3).
- [ ] The Full gym lists: every name is a seeded, non-custom library exercise, 5 entries, no repeats.
- [ ] The finish call with a plan creates exactly those routines, exercises, days and setup, saves the unit and sets `isOnboarded` in one transaction; a missing library exercise rolls everything back and rethrows; a second call creates nothing.
- [ ] Quick start's plan rows and Start training use the generated plan; after Skip they show the Starter plan, and changing Goal, Experience or Schedule on a row changes them.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
