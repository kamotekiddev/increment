# 05: "I'll build my own routines"

**What to build:** The text link on Your plan skips the plan: it saves the unit and the onboarded flag, creates no routines and opens the Routines tab (owner to confirm this choice, spec Further Notes). The finish call gains a form with no plan. A second call creates nothing. Feature 4 will skip the Reminders step for this path because there are no routine days. See `../spec.md`.

**Blocked by:** 01, 04

**Status:** ready-for-agent

- [ ] Tapping the link saves the lifter's unit (kg or lb), sets `isOnboarded` and creates no routines, in one transaction.
- [ ] The app opens on the Routines tab, empty, and Welcome never shows again.
- [ ] A repeat call (double tap) changes nothing.
- [ ] `npx tsc --noEmit`, `npx expo lint` and the Jest suite pass.

## Comments
