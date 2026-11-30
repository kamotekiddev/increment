# 02: Reminders step: time choices

**What to build:** The Reminders step offers 7:00 AM, 12:00 PM and 6:00 PM (preselected) as single-choice options, plus Other, which opens the phone's own time picker as Settings' reminder time sheet does. A picked Other time shows selected. Turn on reminders saves the chosen time. The choices announce as a selected or unselected single choice to VoiceOver and TalkBack. Tested at seam A.

**Blocked by:** 01 (Reminders step: Turn on and Not now)

**Status:** resolved

- [x] 6:00 PM is preselected on first open
- [x] Picking 7:00 AM or 12:00 PM and tapping Turn on reminders saves that time
- [x] Other opens the time picker; the picked time shows selected and is what Turn on reminders saves
- [x] Not now saves no time
- [x] The choices are announced as one single-choice group
- [x] Seam A tests cover each time; lint and typecheck pass
