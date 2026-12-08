# 02: Library, Progress, Records and Settings frames match the canvas

**What to build:** A lifter sees the canvas's sizes, spacing and copy on the Library variants (including no results), the Progress variants (empty, bodyweight, live chart, Choose exercise states), All records, the Settings reminder states (on, no training days, denied) and the Data screens not marked "Later". Compare each frame with its screen on both platforms; fix every difference or record it as kept on purpose.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each frame is compared and the result is listed in the ticket's notes.
- [ ] Frames marked "Later" on the canvas (Automatic backups, Export, Keep sheet, Delete all data) are left as they are.
- [ ] `npx tsc --noEmit`, `npx expo lint` and `npx jest` pass.

## Notes (2026-12-08, from the canvas files; not yet checked on a device, see ticket 04)

Fixed (shared parts first): ChipRow gap 6, chip padding 14, label 13 semibold, margins around it net of its 3 dp touch padding; HeaderPillButton padding 14 and label 14 (Library and Workout frames agree); NavigationRow (Workout history) 64 tall, padding 14/12, tile on the page colour, 13/18 detail, 12 below Records; Settings rows 52 (new `size.settingsCardRow`), regular labels, section headings and notes 2 in, notes 12/17, 20 between sections; FileSummaryCard detail 13/17 and rows 14/20; sub-screen subtitle 6 below the title, 15/22; bottom-bar warning soft text, 10 gap, 12 above the button; text button 48 (was 46); `Button` gets `lead` (16 label) for the pinned data-screen buttons; stretch uses `train.sheetButton`.

| Frame | Result |
| --- | --- |
| Library | Fixed: chip and count margins, search right padding 4 with the clear button, Create pill 14/14. |
| LibraryEmpty | Fixed: card top 20 and padding 20/16, title 20, Create 52 with the white-on-accent Pro tag (new `onAccentTint`), Did you mean chips 38 tall (44 touch kept with hitSlop). |
| Progress, ProgressEmpty, ProgressBodyweight | Fixed: chip row gaps, change-line gap 6, record row name/date gap 2, date/tag gap 6, unit 12, See all gap 6, history row. Kept: record and list dividers stay `colors.line` (canvas #EDEDEA has no token). |
| ProgressChart | Fixed: 18 above the toggle, 10 below it. Matches otherwise. |
| ProgressPick, ProgressPickSearch, ProgressPickNoResults | Fixed: grabber 10 and 14 gaps, title 22/28 (`lineHeight.heading`), search 10 below, row gap 10, status line 14/8, no-results card 14 down, padding 20/16, title 18/24, link 14 with the onFill Pro tag. Copy matched. |
| RecordsAll | Fixed: chips 14 below the header, count 12 below the chips. |
| SettingsReminders | Fixed: row, heading and note sizes above. |
| SettingsRemindersNoDays | Fixed: note now "No training days yet, so nothing will ring." plus the link "Set days on a Routine" (to Routines); test updated. Kept: Routine capitalised (glossary term). |
| SettingsRemindersDenied | Fixed: note sizes. Kept: "Turn on in phone settings" stays a 44 dp stacked link (touch target); the Time row stays shown with the switch off (docs/screens.md decision; the frame hides it). Owner to confirm. |
| Settings 17 pt title | Kept: the frames are the scrolled state. |
| DataBackup, DataBackupPro | Fixed: stat numbers 24/30, labels 13/18, status line soft when no backup and muted once there is one, main button 52 with 16 label, helper note 12/17. |
| DataShare, DataShareAndroid | Fixed: large 32/38 "Backup ready" title under an empty 44 header row, bottom buttons 52/16, Done 48. |
| DataRestorePreview | Fixed: warning text soft, 10 gap, 12 above the button, Choose a different file 52, subtitle spacing. |
| DataRestoreBusy, DataRestoreInvalid, DataRestoreNewer | Fixed: sheets now use the canvas titles, text and two buttons (pure `restoreNotice`, tested). Kept: Newer shows OK, not "Update app" (no store link; product rule 8, owner decision). Sheet side padding stays 24 (ticket 03). |
| DataAuto*, DataExport*, DeleteAll | Left as they are ("Later"). Note: they share `SettingsRow` and `Button`, so the 52 row, regular label and 48 text button reach them too. |
