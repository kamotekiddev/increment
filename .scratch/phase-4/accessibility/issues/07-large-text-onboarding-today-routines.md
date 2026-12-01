# 07: Large text fits: onboarding, Today and Routines

**What to build:** At the phone's largest text size nothing is cut off or overlapping on the onboarding screens, Today and Routines. Text keeps scaling (scaling is never turned off or capped). Rows and buttons with a fixed height become minimum-height where their text can wrap; long Routine and exercise names wrap or shorten cleanly and never hide a Start button; a control that must stay fixed (a round button) keeps its size with no text inside it. Gaps in the ticket 01 list for layout on these screens are fixed here; a screen that cannot fit without a redesign is reported to the owner, not redesigned.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Largest text size: no clipped or overlapping text on any of these screens (checked on both phones' sizes or a simulator)
- [ ] Start buttons stay visible and tappable with a long Routine name
- [ ] The normal text size looks unchanged
- [ ] Lint and typecheck pass

## Comments
