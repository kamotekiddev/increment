# 07: Large text fits: onboarding, Today and Routines

**What to build:** At the phone's largest text size nothing is cut off or overlapping on the onboarding screens, Today and Routines. Text keeps scaling (scaling is never turned off or capped). Rows and buttons with a fixed height become minimum-height where their text can wrap; long Routine and exercise names wrap or shorten cleanly and never hide a Start button; a control that must stay fixed (a round button) keeps its size with no text inside it. Gaps in the ticket 01 list for layout on these screens are fixed here; a screen that cannot fit without a redesign is reported to the owner, not redesigned.

**Blocked by:** 01

**Status:** resolved

- [ ] Largest text size: no clipped or overlapping text on any of these screens (checked on both phones' sizes or a simulator). Not ticked: the owner phone check (ticket 11) confirms it at the largest size; the owner items below also remain.
- [x] Start buttons stay visible and tappable with a long Routine name (Button is `minHeight`, names wrap; the Today deck card is an owner item below)
- [x] The normal text size looks unchanged (every change is a `minHeight` or a footer space that never drops below the designed value)
- [x] Lint and typecheck pass

## Comments

### Done (mechanical fixes)
- Shared `Button`: `large` (56) and `stretch` (52) are now `minHeight`, so every screen and sheet grows with large text. `TabButton`, the Units squares, the question-screen header row, the Your plan Back row, the routine-screen exercise rows and `NameField` are `minHeight` too.
- Names wrap instead of cutting to one line: the Today preview rows, the preview and "Next:" headings, and the routine-screen exercise names.
- Footer space: Question screens, Quick start, Your plan and Reminders measure the pinned footer (`useFooterSpace`, pure `footerPadding` in `src/onboarding/footerSpace.ts`, tested) and keep the larger of the designed space and the measured footer, so the last row is never under the buttons.
- Welcome back is now a scroll view with the same footer space, so it stays reachable.
- Text still scales everywhere; nothing was capped or switched off.

### Needs owner decision (not changed)
- Welcome: fixed 380 pt hero, 38 pt title and absolute buttons; needs a scroll view or a smaller hero.
- Today deck card: fixed 200 pt card with a one-line name cannot hold name, count and Start pill at large text; needs a taller card, a wrapping name or a plain card.
- Schedule seven-day picker and routine-screen `DayPicker`: seven columns cannot hold day names at 200%; the Schedule count cells (64 high) go with it.
- Today week strip: seven equal columns cannot hold day names at 200%.
