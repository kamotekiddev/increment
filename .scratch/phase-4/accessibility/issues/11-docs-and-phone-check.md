# 11: Docs and phone checklist

**What to build:** `docs/design-system.md` gets a short Accessibility section (4.5:1 text, 44 pt targets, text grows with the phone, labels from pure functions, reduce motion). `docs/screens.md` notes the first-path screens as checked. `docs/decisions.md` gets an "Open after feature 5" entry for anything the owner must decide (deck layer colour, screens that need a redesign). `.scratch/phase-4/map.md` feature 5 gets its status line. The owner's phone check is written as a checklist below.

**Blocked by:** 02, 03, 04, 05, 06, 07, 08, 09, 10

**Status:** ready-for-human

- [x] Docs describe the built feature
- [ ] iOS with VoiceOver: install to first logged set, with the screen off the screen
- [ ] Android with TalkBack: install to first logged set
- [ ] Largest text size on both phones: onboarding, Today, Routines, live workout, Offer, Summary
- [ ] Reduce motion on, both phones
- [ ] Light look on both phones (the app is light only)

## Owner phone check

Use a fresh install (or Settings, Your data, Delete all data) so onboarding shows. Tick each line as you go; write anything odd under Comments with the screen name and the phone.

### A. VoiceOver on the iPhone (Settings, Accessibility, VoiceOver)
Swipe right to move, double-tap to activate. Listen for a name, a role and a state on every stop, and for any stop that says only "button" or a bare number.
- [ ] Welcome: one title heading, then "Get started" and "I already have Increment" as two buttons; the hero picture is skipped.
- [ ] Goal: title is a heading; four cards each say title, description, radio and selected or not; Back, Skip (with its hint) and the progress ("Step 1 of 5") are named. Choose Get stronger and hear it become selected.
- [ ] Experience: same shape; one card selected at a time.
- [ ] Schedule: count buttons 2 to 6 are a radio group; changing the count announces the "N days a week" hint; each day reads its full name ("Monday") with checked state; ticking a seventh day or unticking below two reads the refusal notice.
- [ ] Equipment: four checkboxes with state; the question title serves as the group name.
- [ ] Units: kg and lb read as radios with the selected one announced.
- [ ] Your plan: each routine row is one stop (name, days, exercise count); the "Based on" chips read; "Start training" and "I'll build my own routines" are named.
- [ ] Reminders: four time choices are one radio group with the selected one announced; "Other" opens the time sheet (see D); "Turn on reminders" and "Not now" are named.
- [ ] Quick start (repeat the install with Skip on Goal): answer rows read "label: value, default" with a hint; the plan rows read like Your plan's; kg and lb are radios.
- [ ] Welcome back (repeat with "I already have Increment"): the Pro row is one stop and its state change is spoken; Restore purchase, the backup file row, Done and Back to Welcome are named.
- [ ] Today: the card reads "Routine 1 of 3, <name>", then the Start button reads "Start <name>"; the next Routine is reachable with the screen reader action or the card's action, with no drag; the week strip days read "Mon 12, today, workout done"; Settings is named; tabs read role and selected.
- [ ] Routines: each row reads name, days and exercise count, and "locked" when it is; open a routine and hear each exercise row with its sets and reps, the Repeat on group with full day names and checked state, and an invalid name error spoken as an alert.
- [ ] Live workout: the header reads "Workout time, N minutes", not a bare "12:04"; each set row reads weight field, reps field and check as "Set 2, current, 60 kg, 8 reps, done" (empty fields: set number only; blocked check says "Enter a weight first"); type a weight and reps into the fields by name; tick the check and hear it become done.
- [ ] Rest timer after the first set: listen for the value being read on focus only (see C, first item); Skip, -15s and +15s are named.
- [ ] Finish and Discard sheets: see D. After Finish, the Offer reads "Offer 1 of 3", the "Next time" card as one stop with from and to Targets, and "Go up to 62.5 kg" and "Stay at 60 kg".
- [ ] Summary: stats read label first ("Duration, 12 minutes"); each exercise card is one stop in the order name, outcome, records, line, next Target; Done is named.
- [ ] Other screens (labels and targets only): open Library, Progress, History, Settings, Your data, Paywall; every control has a name and a role. Check the Settings kg | lb control and the iOS Switch (see F).

### B. TalkBack on the Android phone (Settings, Accessibility, TalkBack)
Swipe right to move, double-tap to activate.
- [ ] Repeat every VoiceOver line in A on TalkBack, from Welcome to the Summary, and note any wording that differs between the phones.
- [ ] Android system Back on each screen acts as Back (Question screens go back a step; Reminders counts as Not now; Offer screens ignore it by design). It never traps focus.
- [ ] Schedule hint: changing the count reads the hint through the live region.
- [ ] Lists and labels that read twice or in a strange order (note screen and element).

### C. Phone-only unknowns (code could not show these)
- [ ] Rest timer value announcements (VoiceOver and TalkBack): the label is a stable "Rest timer" with the time left as its value. Focus it and confirm it reads once and does not re-read every second while focused or while another element is focused. If it chatters, tell the agent.
- [ ] BottomSheet hides the screen behind it (VoiceOver and TalkBack): open Finish, Discard, Resume or Discard, Reminder time, Delete routine and the routine Limit sheet. Swipe through everything. Focus must start on the sheet title (a heading, no stray icon stop) and stay inside the sheet, never reaching the screen behind.
- [ ] DayPicker group label on iOS: on the routine screen, focus Repeat on and check that the group is named and the seven days read as full names with checked state; on Schedule the question title serves as the group name.
- [ ] Tall sheets on the native sheet: at the largest text size open Finish workout, Discard and the Reminder time sheet. The content must scroll when taller than 90% of the screen, and its buttons stay reachable. Check both phones.
- [ ] Android slide with Remove animations: Settings, Accessibility, Remove animations (or Animation scale off), then move between screens. They must switch with no slide. If a slide remains, tell the agent. Also check that nothing breaks with the setting off.
- [ ] iOS Switch at 31 pt: in Settings the system Switch is drawn at 31 pt and cannot take a larger hit area. Try toggling each switch with your thumb and with VoiceOver on; decide whether it is acceptable (open decision 3 in `docs/decisions.md`). The Android switch should hit easily at 44 pt.
- [ ] Icon glyphs: listen for any control that reads a symbol name instead of its label.

### D. Largest text size, both phones
iPhone: Settings, Accessibility, Display and Text Size, Larger Text, drag to the end (also try Bold Text on). Android: Settings, Display, Font size and Display size to the largest. Use a long routine name ("Upper body strength day") for the checks marked with it. For each screen note any text cut off, overlapping or under a button, and any button you cannot reach.
- [ ] Onboarding: Welcome (known owner item: fixed hero and pinned buttons; see how bad), Goal, Experience, Schedule (known: seven day names and the count cells at 200%), Equipment, Units, Your plan, Reminders, Quick start, Welcome back (scrolls to its buttons). The last row of each is never under the pinned buttons.
- [ ] Today: the deck card with a long name and the Start pill (known owner item), the preview rows, the week strip names (known), the tab bar, the in-progress bar.
- [ ] Routines: list rows, the routine screen (exercise rows with long names, name field, Repeat on picker, known), New routine.
- [ ] Live workout: log a set end to end (type weight, type reps, tick the check) (known owner item: five columns), the header (time and Finish), the Rest panel and its ring (known), the Finish and Discard sheets scrolling.
- [ ] Offer: all text shows, the page scrolls, Go up and Stay are reachable and tappable. Android back is disabled here, so this must work.
- [ ] Summary: stats stack, every card readable, Done pinned and reachable.
- [ ] Normal text size: set the size back to default and confirm every screen looks as before.

### E. Reduce motion, both phones
iPhone: Settings, Accessibility, Motion, Reduce Motion. Android: Remove animations (see C).
- [ ] Today deck: a short drag springs back with no animation; a fly-off to the next Routine has no animation.
- [ ] Rest ring: no smooth drain; the ring steps when the seconds change.
- [ ] Screen transitions: no slide (iOS follows the system; Android per C).
- [ ] Turn it off and confirm the animations return.

### F. Colour, state and targets
- [ ] No state by colour alone, with colour filters (Settings, Accessibility, Colour filters, Greyscale) or squinting: done set (solid circle, white tick), current set (bold, underlined number), selected day (underlined name), done day in the week strip (tick), Offer buttons, choice cards.
- [ ] Small controls are easy to hit: Skip, links under buttons, Settings kg | lb, steppers, the day pickers on a small phone (about 45 dp each), the Paywall close.

### G. Light look (the app is light only)
- [ ] Set the phone to dark mode on both phones. The app stays light and readable on every screen on the path: nothing white on white, no black bars, status bar text readable.
- [ ] Muted lines and chips (the Paywall disabled "Checking…" label is known at 3.7:1) are readable in daylight at normal brightness.

## Comments


## Comments
- 2026-12-09, simulator pass (not a phone check, boxes left for the owner): see `.scratch/phase-4/simulator-check-2026-12-09.md` for what passed and what still needs a phone.
