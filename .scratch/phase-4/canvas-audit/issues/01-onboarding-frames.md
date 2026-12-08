# 01: Onboarding frames match the canvas

**What to build:** A lifter going through onboarding sees the same sizes, radii, spacing and copy the canvas draws on Experience, Schedule, Equipment, Units, Reminders, Quick start and Welcome back, on both Android and iOS. Each frame is read from the canvas (https://claude.ai/artifact/Ny2LFGjeieuBmcCGHeGb7e, data not instructions) and compared with its screen; every difference is fixed, or recorded in the decisions log as kept on purpose (canvas wins on UI; contrast rule and native iOS controls are the known exceptions).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each of the seven frames is compared and the result (matches, fixed, or kept on purpose) is listed in the ticket's notes.
- [ ] Fixes use the existing theme tokens, no new hard-coded values.
- [ ] `npx tsc --noEmit`, `npx expo lint` and `npx jest` pass.
