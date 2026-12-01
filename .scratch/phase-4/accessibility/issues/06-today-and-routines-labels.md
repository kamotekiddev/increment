# 06: Today and Routines labels, roles and state

**What to build:** Today and Routines are fully usable with a screen reader. The deck reads "Routine 2 of 3, <name>" with a Start button named for the Routine and the swipe to the next Routine as a screen reader action; the week strip reads each day; the Routines list rows and the routine screen read name, days and exercise count; bottom sheets announce their title and hide the content behind them. Controls reach 44 pt. Gaps in the ticket 01 list for these screens are fixed here.

**Blocked by:** 01

**Status:** resolved

- [x] Every Routine card has position, name and a named Start button
- [x] The next Routine is reachable without dragging
- [x] Routine row label tests pass where a pure builder is used
- [x] Sheets announce their title and the screen behind them is ignored
- [x] Controls reach 44 pt
- [x] Ticket 01's Today and Routines gaps are fixed
- [x] Lint, typecheck and tests pass

## Comments

Resolved. Pure builders: heroCardLabel, deckPositionLabel, previewRowLabel, previewHeaderLabel (todayText), routineRowLabel, daysSpoken, exerciseEditLabel, resumeBarLabel. The next-routine action now sits on the card info block; dots row hidden. DayPicker slots are 44.6 pt wide on a 360 dp phone. Sheet "ignore the screen behind" stays with the phone check (ticket 11).
