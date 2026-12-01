# 02: Set check and Finish

**What to build:** On the live workout, a light tap when a lifter checks or unchecks a set, only when the set's state really changed (a refused check, such as a blank weight, gives nothing). A success buzz when Finish is confirmed, and nothing when Finish turns out to be a discard because nothing was logged.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Checking and unchecking a set each request a light tap once
- [ ] A refused check requests nothing
- [ ] Confirming a real Finish requests success; the discard branch requests nothing here (its warning is ticket 04)
- [ ] The all-sets-done Finish prompt follows the same rule
- [ ] Lint and typecheck pass

## Comments
