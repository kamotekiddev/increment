# 01: Reminders step: Turn on and Not now

**What to build:** After Start training (on Your plan and on Quick start), a plan with routine days opens a Reminders step before Today. The plan, unit and onboarded flag are saved first, so the step sits outside the root gate that closes onboarding once the flag is set; a killed app on the step reopens on Today. Turn on reminders (6:00 PM, the stored default time) asks the notification permission once through the existing permission module, then switches the Settings reminder on and reschedules the reminders. A denied permission leaves reminders off and goes on to Today, with no error and no second prompt. Not now writes nothing. Either button opens Today. "I'll build my own routines" (no routines) skips the step and opens Routines as today. Back on the step does not return to the saved plan. The step names the days it will remind ("Mon · Wed · Fri"). Tested at seam A in the onboarding module (see the spec's Testing Decisions).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The step shows after Start training from Your plan and from Quick start when the plan has at least one routine with days
- [ ] The step is not shown for "I'll build my own routines"
- [ ] The plan, unit and flag are saved before the step shows; killing the app on the step reopens on Today
- [ ] Turn on reminders with permission granted: reminders on, time 6:00 PM, reminders scheduled once
- [ ] Turn on reminders with permission denied: reminders stay off, Today opens, nothing asks again
- [ ] Not now writes nothing and opens Today
- [ ] Back cannot create the plan twice
- [ ] The step lists the plan's reminder days
- [ ] Seam A tests pass; lint and typecheck pass
