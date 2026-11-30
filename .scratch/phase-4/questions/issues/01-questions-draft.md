# 01: Questions draft

**What to build:** The pure "questions draft" in the onboarding module, with no screens yet. It holds the lifter's answers (Goal, Experience, a set of Schedule days, a set of Equipment options, Units), the defaults (Stay fit and healthy, Just starting, Mon + Wed + Fri, Full gym, kg) and the rules for changing them: single choice for Goal, Experience and Units; Equipment toggles and may end empty; `setScheduleCount` ticks the default days for 2 to 6; `toggleScheduleDay` refuses to go below 2 or above 6; the count is derived from the ticked days; `splitFor` and the hint text ("3 days a week suits a Full body A/B split."). The draft lives in an in-memory store beside the onboarding store, resets to the defaults on Skip and when onboarding finishes, and writes nothing. Quick start reads its defaults from here so the two never disagree. See `../spec.md`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `defaultDraft` equals the Quick start defaults, and Quick start reads them from it.
- [ ] Changing one answer changes only that answer; Equipment can end empty.
- [ ] `setScheduleCount` gives 2: Mon, Thu; 3: Mon, Wed, Fri; 4: Mon, Tue, Thu, Fri; 5: Mon to Fri; 6: Mon to Sat, and the count reads back the same.
- [ ] `toggleScheduleDay` ticks and unticks with the count following, and leaves the draft unchanged when it would go below 2 or above 6.
- [ ] `splitFor` gives Upper/Lower for 2 and 4, Full body A/B for 3, Push/Pull/Legs for 5 and 6, and the hint text matches.
- [ ] Reset returns the default draft whatever was answered; the draft writes nothing (the database and `isOnboarded` are unchanged).
- [ ] Tests go through the onboarding module against `createTestDb()` where the database is involved, never a screen.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
