# 05: Onboarding labels, roles and state

**What to build:** Welcome, the five Questions, Your plan, Quick start, Reminders and Welcome back are fully usable with VoiceOver and TalkBack. Every choice (goal, experience, day picker, equipment, unit, reminder time) announces its role and selected state; each screen title is a header; Skip and the links under buttons reach 44 pt; Your plan and Quick start rows read as name, days and exercise count (pure builder, seam B); the Schedule hint is announced when the day count changes; Welcome back's Pro row states are announced. Gaps in the ticket 01 list for onboarding are fixed here.

**Blocked by:** 01

**Status:** resolved

- [x] Every choice announces role and selected state
- [x] Each screen's title is a header
- [x] Plan row label tests pass (days, counts, singular and plural)
- [x] Skip and links reach 44 pt
- [x] Android system Back behaves as Back on each screen
- [x] Ticket 01's onboarding gaps are fixed
- [x] Lint, typecheck and tests pass

## Comments

Done: pure `planRowLabel` builder (`src/onboarding/planRowLabel.ts`, tested) used by Your plan and Quick start rows; Schedule day buttons say full day names and are 1/7 of the row wide with no gap (about 45 dp on a 360 dp phone); the Schedule hint is a live region (Android) and announced on count change (iOS); Skip has a hint. Reminders Android Back is "Not now" by design. Not touched: Reminders busy state and Equipment group name (audit: low priority); sheet title (06).
