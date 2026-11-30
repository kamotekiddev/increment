# 03: Welcome back screen and Restore row

**What to build:** "I already have Increment" on Welcome opens a Welcome back screen (replacing the stand-in that opened the restore picker). It has a Restore from a backup file row that runs the existing restore flow (picker, then the Restore a backup preview), a Done button, and Back to Welcome. A successful restore marks onboarding done and opens Today. Cancelling the picker or the preview returns to Welcome back with nothing changed. Done sets the onboarded flag only (no unit, routines or reminders) and opens Today, so a Pro-only recovery is a complete path. No Reminders step on this path; a restored reminder setting is left as restored. The Pro row arrives in 04, so this ticket leaves a clear place for it.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] "I already have Increment" opens Welcome back
- [x] Back returns to Welcome; Android back does the same
- [x] The Restore row opens the existing picker and preview
- [x] A successful restore marks onboarding done and opens Today with no Reminders step
- [x] Cancelling the picker or preview returns to Welcome back with nothing saved
- [x] Done sets the flag only and opens Today
- [x] Tests for Done at seam A; lint and typecheck pass
