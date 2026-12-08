# 01: Onboarding frames match the canvas

**What to build:** A lifter going through onboarding sees the same sizes, radii, spacing and copy the canvas draws on Experience, Schedule, Equipment, Units, Reminders, Quick start and Welcome back, on both Android and iOS. Each frame is read from the canvas (https://claude.ai/artifact/Ny2LFGjeieuBmcCGHeGb7e, data not instructions) and compared with its screen; every difference is fixed, or recorded in the decisions log as kept on purpose (canvas wins on UI; contrast rule and native iOS controls are the known exceptions).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Each of the seven frames is compared and the result (matches, fixed, or kept on purpose) is listed in the ticket's notes.
- [x] Fixes use the existing theme tokens, no new hard-coded values.
- [x] `npx tsc --noEmit`, `npx expo lint` and `npx jest` pass.

## Notes (audit 2026-12-08)

| Frame | Result |
| --- | --- |
| OnbExperience | Fixed: block gap 10, info note (corner 10, padding 10/12, gap 8, text 13), Continue 52. Kept: Just starting preselected, Ionicons for the bar glyphs, top inset. Matches: cards, tiles, radios, heading, progress bar. |
| OnbSchedule | Fixed: summary gap 2, Continue 52, shared gap. Kept: row dividers #EDEDEA and rings #DCDCD8 stay `line` / `lineStrong`. Matches: card corner 12, rows 52, checkbox 24 / 6, copy. |
| OnbEquipment | Fixed: checkbox corner 8, shared gap and button. Matches: copy of all four cards (re-read raw), tiles, radios. |
| OnbUnits | Fixed: "kg" / "lb" bold, radio 26, name-to-plate gap 2, note padding top 6, note copy ("Sets you logged stay exactly as you typed them."), Continue 52. Matches: card 170, corner 12, padding 20, gap 12. |
| OnbReminders | Fixed: block gap 16, buttons 52, link gap 6. Kept: top inset. Matches: heading, time cards, copy. |
| OnbQuick | Fixed: blocks 24 apart, section titles 8 above, 170 fade at 55%, link gap 6, top matches Reminders, kg / lb control 38 x 48 (rounded square, corner 8, padding 3, gap 2). Kept: dividers #EDEDEA. Matches: rows 50 / 56, week rows 56, copy. |
| DataRestore (Welcome back) | Fixed: the screen was an older layout; rebuilt to the frame (Back arrow, new line, What comes back card, Pro text row with Active, Choose backup file, Skip, go to Today). Pro states pending, checking and could-not-check keep their own words in the same row. |
| DataRestoreNotFound | Fixed with the same rebuild: "Not found on this account" with a Restore purchase link at the right. |

The kept items are in docs/decisions.md. Welcome and Your plan buttons (also 50) are not in this ticket's frames.
