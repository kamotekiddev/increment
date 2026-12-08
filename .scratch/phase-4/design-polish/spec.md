# Design polish

Status: resolved

Bring the Android code in line with the 2026-12-07 design polish on the Increment canvas (https://claude.ai/artifact/Ny2LFGjeieuBmcCGHeGb7e). Grilled 2026-12-08. The design log is the visual source of truth for sizes, colours and copy; this spec records what the log leaves open and the decisions made on top of it.

## Problem Statement

The design canvas was polished across almost every screen, but the app still has the old look and a few old behaviours. A lifter sees a back button on its own row with a large title under it, floating action buttons over scrolling content, green text for information, a 2-column card grid for Routines, a text-only dropdown to change the exercise on Progress, a Pro badge that looks like an action, and Restore in the same green as every harmless button. Screen readers read the week strip as 21 separate pieces and the Reorder list can only be changed by dragging. The pieces are inconsistent: the same idea (a Pro marker, an add button, a record row) is drawn three ways.

## Solution

Build the polish once as shared pieces, then adopt them screen by screen:

- **Shared pieces:** sub-screen header (back and editing variants), header pill button, bottom action bar (white with hairline, danger variant), add row, Pro tag, Info tag, New tag, record tag, navigation row, chip row, record row, week strip cell, Discard-changes sheet.
- **Screens:** Settings and its sub-screens, Routines, Routine, Edit and New routine, Reorder exercises, Library, New and Edit exercise, Progress (including a Choose exercise sheet), Personal records, Workout history and Past workout, Today (including Rest day) and Live workout.
- **Behaviour changes** that come with it are listed under Implementation Decisions.

## User Stories

1. As a lifter, I want the back button and the screen title on one line, so that I see more of the screen.
2. As a lifter, I want editing screens to show a close (✕) instead of a back arrow, so that I know leaving throws my changes away.
3. As a lifter with unsaved edits, I want a "Discard changes?" sheet when I tap ✕ or the Android back gesture, so that a mis-tap doesn't lose my work.
4. As a lifter with no edits, I want ✕ to close straight away, so that I'm not asked a pointless question.
5. As a lifter, I want the main action pinned in a white bar at the bottom, so that content never scrolls under a floating button.
6. As a lifter restoring a backup, I want the "This replaces everything on this phone" warning right above a red Restore button, so that I can't miss what it does.
7. As a lifter, I want secondary actions (Create, Edit, Done, Finish) in one consistent pill, so that I find them in the same place.
8. As a lifter on the free plan, I want a grey Pro tag on Pro-only actions, so that I know before I tap, and a Pro lifter sees no tag.
9. As a screen-reader user, I want Pro actions to end with ", a Pro feature", so that I hear it before I tap.
10. As a lifter, I want green only on actions, selection and progress, so that dates, counts and step numbers don't look tappable.
11. As a lifter, I want "Add exercise" and "Add step" as the last row inside their list, so that adding sits where the list ends.
12. As a lifter, I want Routines as one column of rows with "Mon, Thu · 5 exercises" under each name, so that I can scan them.
13. As a lifter with a workout in progress, I want that routine's row to say "In progress", so that I can resume the right one.
14. As a lifter after a refund, I want locked routines greyed with a lock and Pro tag, so that I know which are locked and why.
15. As a free lifter at the 3-routine limit, I want "New routine" to carry a Pro tag and open the limit pop-up, so that I'm not sent to an empty form.
16. As a lifter, I want the Routine screen to show Sun to Sat day tiles with my training days highlighted, so that I see the schedule at a glance.
17. As a lifter, I want "Last done {date}" on a routine, hidden if it was never done, so that the line is never empty or wrong.
18. As a lifter, I want Start workout pinned at the bottom of the Routine screen, so that it is always within reach.
19. As a lifter reordering exercises, I want position numbers, a 6-dot handle and a helper line, so that I know what dragging does.
20. As a TalkBack user, I want Move up and Move down actions on each handle, so that I can reorder without dragging.
21. As a lifter, I want Reorder to list the routine's real exercises, so that I reorder what I'm editing.
22. As a lifter, I want the Library Create pill, routed to the Unlock Pro screen when I'm free and to the real form when I'm Pro, so that I'm not sent through the wrong screen.
23. As a lifter, I want a clear (✕) button in Library search when it has text, so that I can start over in one tap.
24. As a lifter, I want the muscle filter chips to scroll sideways, so that none are cut off.
25. As a free lifter, I want a line "Custom exercises are part of Pro." above Unlock Pro, so that I know why the form ends in a paywall.
26. As a lifter creating an exercise, I want a plain "Add" button for the demo and grey step numbers, so that the form is calm.
27. As a lifter, I want Progress to show chips for the 5 exercises I trained most recently, so that I can switch exercise in one tap.
28. As a lifter, I want the selected exercise always visible in the chip row, so that I never lose my place.
29. As a lifter with a long history, I want a search button that opens a Choose exercise sheet, so that I can reach any exercise.
30. As a lifter searching, I want matching text highlighted and trained exercises first, so that I find the right one quickly.
31. As a lifter whose search finds nothing, I want a "Create “{query}”" link (with a Pro tag if I'm free), so that I can add it as my own exercise.
32. As a lifter with no workouts yet, I want the chips to show exercises from my routines, so that Progress isn't empty.
33. As a lifter, I want a "Workout history" row at the bottom of Progress with "Last workout {date}", so that history is found where my progress is.
34. As a lifter, I want Personal records to use one row layout, units always shown, and a New tag beside the date, so that values line up.
35. As a lifter, I want "14 records · 3 new" to count the New tags correctly, so that the summary matches the list.
36. As a lifter, I want history rows as date tiles with a record tag ("3 records"), so that long lists scan fast.
37. As a lifter, I want month headers with a workout count, so that I see how much I trained.
38. As a lifter with no history, I want a "Go to Today" button, so that the empty screen leads somewhere.
39. As a lifter viewing a past workout, I want a legend (Hit target / Below target) and per-set descriptions, so that colour is never the only signal.
40. As a lifter, I want a "New record" tag next to the exercises that set a record in that workout, so that I can see what I achieved.
41. As a lifter, I want Settings to always have the Reminders section with the real training days, so that I know when it will ring.
42. As a lifter, I want the default rest stepper to use drawn − and + in 40dp buttons, so that it is easy to hit.
43. As a free lifter, I want the Pro row to say "Unlimited routines, charts and backups", so that I know what I'd get.
44. As a free lifter, I want "Back up and move phones" to carry a Pro tag, so that I know creating a backup needs Pro (restoring stays free).
45. As a lifter, I want Today's week strip to read as one item per day, so that a screen reader isn't flooded.
46. As a lifter with 2 or more routines today, I want dots under the deck showing which card I'm on, hidden when there is just one.
47. As a lifter on a rest day, I want a white card with "3 of 3 workouts done this week" and a segmented bar, so that I see my week at a glance.
48. As a lifter on a rest day, I want "Next: Push day A" to be tappable, so that I can open the routine.
49. As a lifter in a workout, I want Previous and Next at the bottom, with Next showing the next exercise and turning green when every set is checked.
50. As a lifter on the last exercise, I want Next to become "Finish workout" with "{n} sets not done" or "Every set logged".
51. As a lifter, I want Finish to open "Finish this workout?" if sets are left and the summary if everything is logged.
52. As a lifter, I want progress as one segment per exercise, so that I see where I am.
53. As a lifter, I want "Exercise 1 of 5" and "2 of 3 sets" in the header, so that both counts are in one place.
54. As a lifter whose target weight doesn't change, I want "Today {weight}" in black without an up arrow, so that I'm not told it went up.
55. As a lifter who ticks a set by mistake, I want to tap the check again to undo it, and the rest timer that tick started to stop.
56. As a lifter, I want numbers in tabular digits, so that columns line up.
57. As a keyboard, D-pad or Switch Access user, I want a visible focus outline on shared buttons and links, so that I can see where I am.

## Implementation Decisions

**Delivery.** One foundation branch first, merged to `main`; then five area branches, each from `main`:

| # | Branch | Contents | Needs |
|---|---|---|---|
| 1 | Foundation | All shared pieces below, tokens (danger red `#C62828`, tag fills, grey small-text colour), tabular digits, focus outline on shared components | none |
| 2 | Settings and data | Reminders section always shown, reminder line from the schedule, rest stepper, Pro row line, Pro tag on backup row, Your data / Backup ready / Restore (red, bar) | 1 |
| 3 | Routines and editing | Routines list, Routine view (day tiles, info line, bottom bar), Edit routine, New routine, Reorder, Locked routine row, free-limit pop-up | 1 |
| 4 | Exercises | Library header and search clear, New and Edit exercise forms, free paywall line | 1 |
| 5 | Progress and history | Chip row, Choose exercise sheet, Personal records, All records, Workout history, Past workout | 1 |
| 6 | Today and Live workout | Week strip, deck dots, Rest day card, Live workout bottom bar, segments, Finish, set undo | 1 |

**Shared pieces (foundation).**
- *Sub-screen header*: replaces `BackTitleHeader` and the `ScreenHeader` uses on screens reached with a back button. Two variants: back arrow, or close (✕) for editing screens. Optional right slot for the header pill button or a ⋯ menu. Tab screens and the screens the log excludes (Exercise detail, Onboarding steps, Welcome back) keep their current headers.
- *Header pill button*: one component; text only; 34dp visible in a 44dp touch area; optional trailing Pro tag with 6dp right padding.
- *Bottom action bar*: restyle `BottomBar` to a white surface with a hairline on top and the log's padding; add a destructive variant (red button, warning with red icon directly above it). Existing users (Export, Restore, Backup ready) adopt it automatically.
- *Tags*: one tag component family for Pro, Info and New/record, replacing use of `Pill` for these. The Pro tag is hidden for Pro lifters and adds ", a Pro feature" to the host's accessibility label; the "Pro" decision stays in the single Pro-limits place (ADR 0004: the store decides Pro).
- *Add row, navigation row, chip row, record row, week strip cell*: one component each, per the log's sizes.
- *Discard-changes sheet*: one shared sheet, shown by ✕ and the Android back gesture on Edit routine, New routine, Reorder exercises, New exercise and Edit exercise only when the form differs from its starting state. A new pure `isDirty` check compares current and starting values. Reorder's Done saves the order; its ✕ asks first when the order changed.
- *Tabular digits and focus outline*: added to the shared `Text` number styling and to every shared interactive component. No sweep over untouched screens.

**Behaviour decisions.**
- *Progress chip row*: shows at most **5** exercises, most recently trained first. The selected exercise is always in the row (appended and scrolled into view when it is outside the 5). With no workouts yet, the 5 come from the lifter's routines. The first item is a round search button ("Find an exercise") opening Choose exercise.
- *Choose exercise*: "Trained recently" (name, last top set and date, check on current) and "Not trained yet" (name only), drawn from the whole Library. On search focus it expands and collapses to one flat list, trained first, with a live status "{n} results · trained first". Matching ignores case and matches anywhere in the name. The no-results card has a "Create “{Query}”" link with a Pro tag for free lifters, which opens the free Unlock Pro create screen.
- *Library Create*: free lifters go to the Unlock Pro create screen; Pro lifters go to the real create screen.
- *New routine at the limit*: the Pro tag and the limit pop-up show when the lifter is free and at the free limit (3 routines), including after a refund. The limit is read from the existing free-limit setting, never repeated as a literal in screens.
- *Locked routine rows*: follow the glossary's **Locked routine** (past the 3 oldest while not Pro). With 4 routines and no Pro, exactly 1 row is locked.
- *Reminder line and Rest day card*: built from the routines' real schedule (no fixed text, no fixed "3"). Day lists use the existing Sunday-first display order.
- *Last done*: from Workout history; hidden when the routine has never been done.
- *Records*: Progress and All records already read one calculation; keep it that way and only change the row presentation, wording ("Personal records", "Estimated 1-rep max", dates with weekday) and the "n records · m new" count.
- *Live workout set undo*: tapping a done set's check returns it to "not done" with its weight and reps kept, stops and dismisses the rest timer if that tick started it, and reverts the segment and Next state. Records are only evaluated at finish.
- *Live workout Finish and Next*: Next is grey while the current exercise has unchecked sets and green when every set is checked; on the last exercise it becomes "Finish workout" with "{n} sets not done" or "Every set logged"; the header Finish pill is hidden there. Sets left → "Finish this workout?" sheet; everything logged → summary. The ⋯ menu keeps Discard only.
- *Settings "Back up and move phones"*: gets the Pro tag for free lifters but still opens Your data. This **supersedes** the earlier settings-redesign decision "no Pro tag, open for everyone": the row still opens for everyone, only the tag is new. Restoring a backup stays free; creating one is Pro.

**Content descriptions** follow the log verbatim for each screen (week strip day, record row ending ", new record", routine row, set chip "Set 3, 62.5 × 7, below target", handle "Move {exercise}, position {n} of {total}").

## Testing Decisions

- A good test checks external behaviour: the strings and states a screen is given, never how a component is built. Components and layout are not unit-tested (the repo has no component tests); they are covered by `npx tsc --noEmit`, `npx expo lint` and a manual check on a phone.
- The seam is the **pure text and state builders**, extended where they exist and added only where missing. One new helper, `isDirty`, is new.
- Modules to test:
  - Routine row text and spoken form, in-progress and locked variants (prior art: `routineDays.test.ts`).
  - Week strip cell label, rest card text, deck dots label and hide rule (prior art: `todayText.test.ts`, `todayState.test.ts`).
  - Progress chip row: cap of 5, selected exercise included, routine fallback; Choose exercise ordering, flat search, highlight ranges, result count, no-results (prior art: `pickerFilter.test.ts`).
  - Record row text, New tag, "n records · m new" count (prior art: `recordsQueries.test.ts`, `allRecordsQueries.test.ts`).
  - Reminder line from the schedule (prior art: `remindersDaysNote` test).
  - `isDirty` for the five editing forms.
  - Live workout: Next and Finish state, finish routing, set undo and rest-timer stop (prior art: existing workout state tests).
- Run the full Jest suite before calling any branch done.

## Out of Scope

- Swipe left/right between exercises in Live workout (revisit after the redesign ships).
- A full-app sweep for tabular digits and focus outlines on screens the log doesn't touch.
- Automatic backups, Export progress, Keep sheet and Delete all data: marked "Later" on the canvas, left as drawn.
- Exercise detail, Onboarding steps and Welcome back headers (unchanged on purpose).
- The log's open questions other than bench press volume: they are canvas sample-data typos (weekly count, two routines on Thursday, Push day A count, "2 routines locked" label, exercise and routine naming, Overhead press weight). The app already derives these from real data, so no code change; fix the canvas example instead.
- Component (render) tests.

## Further Notes

- Week order is already Sunday first in the code (`DISPLAY_ORDER`), so the log's week-order item needs no work beyond using it in the new Routine day tiles.
- The weekly "done of planned" count already comes from the schedule (`weekTotals`); the Rest day card only changes its presentation.
- Update `docs/screens.md` and `docs/design-system.md` in each branch when it changes behaviour or a pattern they describe (process rule 17), and update the design log checkboxes as items land.
- Follow-up for **`/to-tickets`**: cut tickets along the six branches above; the foundation branch is the only blocker.

## Decided after implementation (2026-12-08)

- **Demo row on New and Edit exercise:** not built, no disabled placeholder. Stays an open decision in `docs/decisions.md` until demos get their own spec (owner).
- **"+ Add set" in Live workout:** build as a separate small ticket (copies the previous set, this workout only, routine unchanged). Recorded in `docs/decisions.md`.
