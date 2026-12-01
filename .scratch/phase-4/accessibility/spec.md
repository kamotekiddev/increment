# Accessibility: spec

**Status:** built on `feature/accessibility` (tickets 01 to 11); owner phone check pending (ticket 11)

Phase 4 feature 5 (see `.scratch/phase-4/map.md`). Built on its own branch from `main`, after features 1 to 4. It ends with something usable on a phone: a lifter using VoiceOver or TalkBack, or the largest text size, can go from install to a first logged set without help.

> **This is an audit and fix pass, not a build from zero.** Earlier features already gave most controls a role and a label, the Today deck and the Rest timer announce themselves, and `minTouch` (44 pt) exists. This feature finds what is still missing or wrong on the first-logged-set path, fixes it, and adds the two automated checks below so it stays fixed.

## Problem Statement

A lifter who is blind, has low vision, or sets the phone to its largest text size cannot be sure the first workout is possible. Some spoken labels say too little (a set's done check says "Set 2 done" but not the weight and reps it records), some text may be cut off when it grows, some small controls may be under 44 pt, and a colour change could quietly drop text below readable contrast. Nobody has checked the whole path in one go, on both phones.

## Solution

One pass over the **first-logged-set path**: Welcome, the Questions, Your plan or Quick start, Reminders, Welcome back, Today, Routines, the live workout, the Offer and the Summary. On that path every control is reachable and understood by VoiceOver and TalkBack, text still fits at the largest text size, targets are at least 44 pt and text has at least 4.5:1 contrast. Every other screen gets labels and 44 pt targets only. A palette contrast test and tests on the spoken label builders keep the result from drifting. The owner checks the path by hand on both phones.

## User Stories

1. As a lifter using VoiceOver or TalkBack, I want every button, switch, tab and row on the first path to have a spoken name, so that I know what I am about to tap.
2. As a screen reader user, I want each control's role announced (button, tab, switch, checkbox, header), so that I know how it behaves.
3. As a screen reader user, I want a selected or checked state announced on choices (goal, experience, day picker, equipment, unit, time choices, tabs), so that I know what is chosen.
4. As a screen reader user, I want each screen's title announced as a header, so that I know where I am and can jump between headings.
5. As a screen reader user on Welcome, I want Get started and "I already have Increment" read as two clear buttons, so that I choose my path without sight.
6. As a screen reader user on the Questions, I want the one-line hint and the Skip control read with the question, so that I understand the choice and my way out.
7. As a screen reader user on Schedule, I want the day picker announced as seven day buttons with their selected state, and the "N days a week" hint announced when the count changes, so that I can set my week.
8. As a screen reader user on Your plan and Quick start, I want each routine row read as its name, days and exercise count, so that I can hear the plan.
9. As a screen reader user on Reminders, I want the time choices read as a single choice from a group, with the selected one announced, so that I can pick a time.
10. As a screen reader user on Today, I want the Routine cards read with their position ("Routine 2 of 3") and a Start button named for the Routine, so that I can start the right workout.
11. As a screen reader user, I want the deck's swipe to next Routine available as a screen reader action, so that I can reach every Routine without a drag.
12. As a screen reader user in the live workout, I want each set's done check to say the set number, the weight and the reps ("Set 2, 60 kg, 8 reps, done"), so that I know what I am logging.
13. As a screen reader user in the live workout, I want the weight and reps fields to say which set and which field they are, so that I type into the right cell.
14. As a screen reader user, I want the current set announced as current, so that I know where to log next.
15. As a screen reader user, I want the Rest timer read as time left, with Skip and the adjust buttons named, so that I can manage rest without seeing the ring.
16. As a screen reader user, I want the Rest timer not to spam announcements every second, so that I can still hear my own screen reader.
17. As a screen reader user on the Offer, I want Go up and Stay read with the new Target ("Go up to 62.5 kg") and the progress ("Offer 1 of 3"), so that I can decide.
18. As a screen reader user on the Summary, I want the headline, the stats and the Done button read in a sensible order, so that I hear how the workout went.
19. As a lifter with low vision, I want to use the largest text size without any text cut off or overlapping on the first path, so that I can read everything.
20. As a lifter with low vision, I want buttons and rows to grow with the text instead of clipping it, so that labels stay whole.
21. As a lifter with low vision, I want a long Routine or exercise name to wrap or shorten cleanly at large text, so that it never hides a Start button.
22. As a lifter with low vision, I want the live workout's set rows to stay usable at the largest text size (weight, reps and the check all reachable), so that I can log a set.
23. As a lifter with low vision, I want text on every background at 4.5:1 contrast or better, so that I can read muted lines, chips and buttons.
24. As a lifter with low vision, I want a token change that breaks contrast to fail a test, so that a later restyle cannot undo this.
25. As a lifter with big fingers or a tremor, I want every tappable control at least 44 pt, so that I do not miss it.
26. As a lifter with big fingers, I want small controls (the Default rest − and +, Skip, links under buttons, the close and back buttons) to reach 44 pt with hit areas, so that the design stays small but the target is large.
27. As a lifter who is sensitive to motion, I want the Today deck and other animations to respect the phone's reduce motion setting, so that nothing moves when I asked it not to.
28. As a lifter, I want information never carried by colour alone (the Offer's Hold, Stay and Go up, the done state of a set, a selected choice), so that colour blindness does not hide state.
29. As a lifter on Android, I want TalkBack to read the same labels as VoiceOver does on iOS, so that the app is equally usable on both.
30. As a lifter on Android, I want the system Back to behave as Back on each screen, so that it never traps a screen reader user.
31. As a lifter on any other screen (Library, Progress, History, Settings, Backups, Paywall), I want controls to have a name and a 44 pt target, so that the whole app can be operated, even if the pass is lighter there.
32. As a lifter who opens a bottom sheet, I want the sheet's title announced and the content behind it ignored by the screen reader, so that I do not wander out of the sheet.
33. As the owner, I want a list of every fix and every remaining gap, so that I can approve the pass or ask for more.
34. As the owner, I want the first-path check written as a checklist I can follow on both phones, so that "checked by hand" is a repeatable thing.

## Implementation Decisions

- **Scope is the first-logged-set path in full; everything else gets labels and 44 pt targets only.** The path: Welcome, Goal, Experience, Schedule, Equipment, Units, Your plan, Quick start, Reminders, Welcome back, Today (deck, week strip, Routine cards), Routines (list and routine screen), the live workout (set rows, Rest timer, Finish and Discard sheets), the Offer and the Summary. Other screens: Library, Progress, History, Records, Settings, Backups, Export, Paywall, Pro unlocked.
- **The pass starts with an audit.** The first ticket walks every screen on the path with a screen reader and at the largest text size and writes down each gap (missing label, wrong role, missing state, clipped text, small target). The fix tickets work from that list. The audit also reads the code for fixed heights on text rows and for lines with a line limit, which are the likely places text is cut off.
- **Contrast.** The app is light only, so one set of tokens is checked. Every text colour paired with every background it is used on must reach 4.5:1. Known from a first calculation: muted text on the accent tint is 4.51 (passes by a hair), and white text on the lighter accent deck layers is about 2.8 (fails; check whether any text sits there; if so change the colour or the layer, if not it stays decorative). Faint icon colour is 3.67, which is acceptable for icons and not for text. A fix changes the token, not a single component.
- **Large text.** Text keeps scaling with the phone's setting; the app does not turn scaling off or cap it. Rows and buttons that have a fixed height grow with their text (a minimum height instead of a fixed one) where the text can wrap. A control that must stay a fixed height (a round button, a set check) keeps it, with its text never inside it.
- **Spoken labels are built by pure functions** where they include data (set row, rest time, Offer target, routine row, day). They live next to the existing pure text modules and use the units the lifter chose (kg or lb, as typed). A screen only passes data to them.
- **Set row.** The done check's label includes the set number, weight, unit and reps once they are filled; with empty fields it says only the set number. The weight and reps fields say their set and field name.
- **Targets under 44 pt reach it with hit areas**, not by growing the design. The existing 44 pt token is the one value to use; no new size is invented.
- **Roles and state.** Choice groups (goal, experience, equipment, unit, reminder time) expose a selected or checked state on each option. Screen titles are headers. Switches, tabs and checkboxes already have roles and stay as they are.
- **Reduce motion** is already read by the Today deck. The audit lists any other animation (the Rest timer ring, the Offer, the Summary) and gates each on the same setting.
- **No new setting, no schema change, no new dependency.** Accessibility follows the phone's own settings.
- **No ADR:** reversible, nothing surprising.
- **Docs.** `docs/design-system.md` gets one short Accessibility section (the rules above: 4.5:1, 44 pt, text grows, labels from pure functions), and `docs/screens.md` notes the first-path screens as checked. `docs/decisions.md` gets an "Open after feature 5" entry for anything the owner must decide.

## Testing Decisions

- A good test checks what a lifter or a screen reader can perceive, not how a component is built: given a set of 60 kg × 8 that is done, the label says so; given a palette, the text pairs are readable.
- **Seam A, palette contrast (new, one pure module and one test).** A contrast ratio function and a list of the allowed text-on-background pairs in the palette. The test asserts each pair is at least 4.5:1, so a token change that drops one fails. Large-text and icon pairs are listed separately with a 3:1 floor, so the 4.5:1 list stays strict.
- **Seam B, spoken label builders (existing pattern, existing modules).** Pure functions for the set row label, the Rest timer label, the Offer button labels, the routine row label and the day label are tested with real values (60 kg × 8 with a 2.5 kg Jump, 135 lb, 1:30 rest, a Routine with three days). Cases: filled and empty set, current set, done set, kg and lb, singular and plural, a named Routine.
- **Screens are checked by the owner on both phones**, as for features 1 to 4: VoiceOver on the iPhone, TalkBack on the Android, the largest text size on both, light look, reduce motion on. The check is a written checklist in the last ticket.
- No source-scan test ("every Pressable has a label"): it tests structure, not behaviour, and the phone check finds the same gaps.
- Prior art: `todayText.test.ts`, `workoutPromptText.test.ts`, `repsText.test.ts` and `elapsedText.test.ts` for label-style pure text tests; `yourPlanText.test.ts` and `quickStartText.test.ts` for onboarding copy; `entitlementDecision.test.ts` for a small pure decision with a table of cases.

## Out of Scope

- Haptics (feature 6) and the splash screen (feature 7).
- A dark theme (the app is light only); contrast is checked on the light tokens, and a dark set must pass the same test when it arrives.
- A custom text size setting, a high-contrast mode or any new Settings row.
- A full audit of Library, Progress, History, Settings, Backups and the Paywall beyond labels and 44 pt targets.
- Voice control, switch control and keyboard navigation beyond what the screen reader gives for free.
- Localisation of spoken labels (English only for now).
- Redrawing the design canvas, unless a contrast fix changes a colour the canvas shows.

## Further Notes

- **Gate.** The Phase 4 gate (install to first logged set in under 3 minutes) is checked by the owner after feature 7; this feature only has to leave the path usable with a screen reader and at the largest text size.
- **Open for the owner:** if the audit finds text on the lighter accent deck layers, the owner picks between darkening the text, lightening the layer or removing the text. If the audit finds a screen where large text cannot fit without a redesign, the audit says so and the owner decides before any layout change.
- **Likely tickets (for `/to-tickets`):** the audit; the contrast module and any token fix; the set row and Rest timer labels; Today, Routines and onboarding labels, roles and state; large-text layout fixes on the first path; 44 pt targets and labels on the other screens; docs and the phone checklist.
