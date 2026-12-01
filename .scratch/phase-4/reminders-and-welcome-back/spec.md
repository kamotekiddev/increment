# Reminders step and Welcome back: spec

**Status:** built on `feature/reminders-and-welcome-back` (tickets 01 to 05); owner phone check pending

Phase 4 feature 4 (see `.scratch/phase-4/map.md`). Built on its own branch from `main`, after features 1 to 3 (merged). It ends with something usable on a phone: Start training on Your plan or Quick start opens a Reminders step when the plan has routine days, and "I already have Increment" opens a real Welcome back screen.

> **Stand-ins this feature removes.** Start training (Your plan and Quick start) opens Today directly; "I already have Increment" opens the plain Restore from a backup flow. Both are replaced here. Features 1 to 3's phone checks are still pending with the owner; this feature does not wait for them.

## Problem Statement

A new lifter finishes the plan and lands on Today, with reminders off and no prompt ever explaining them. The Reminder is the nudge that gets the first workout done, and it only exists in Settings, which a new lifter has not opened. A lifter who reinstalls the app, or moves to a new phone, taps "I already have Increment" and gets a bare file picker: no sign that their Pro purchase was found, no way to restore it from another account, and the restore path is hidden behind a screen that does not say what it is for.

## Solution

**Reminders step.** After the plan is created, a Reminders step asks "When should we remind you?" for the days the plan trains. The lifter picks a time (7:00 AM, 12:00 PM or 6:00 PM, with 6:00 PM preselected, or Other, which opens the phone's time picker) and taps **Turn on reminders**, which asks the phone's notification permission once and switches the existing Settings reminder on at that time. **Not now** leaves reminders off. Either way onboarding is done and Today opens. A plan with no routine days ("I'll build my own routines") skips the step.

**Welcome back.** "I already have Increment" opens Welcome back: a Pro row (checking, found, or not found, with Restore purchase for another account), a Restore from a backup file row that runs the existing restore flow, and **Done**, which marks onboarding done and opens Today.

## User Stories

1. As a new lifter who just tapped Start training, I want to be asked about reminders before Today opens, so that I can set the nudge up without hunting through Settings.
2. As a new lifter, I want the Reminders step to name the days I will be reminded (for example "Mon · Wed · Fri"), so that I know what turning it on does.
3. As a new lifter, I want 6:00 PM preselected, so that I can accept the usual choice with one tap.
4. As a new lifter, I want 7:00 AM, 12:00 PM and 6:00 PM as quick choices, so that I do not need a time picker for the common times.
5. As a new lifter, I want an Other option that opens the phone's own time picker, so that I can pick any time.
6. As a new lifter, I want my Other time shown selected after I pick it, so that I can see what will be saved.
7. As a new lifter, I want Turn on reminders to ask the phone's permission at this moment, so that the prompt makes sense (the plan has just been shown and the reason is on screen).
8. As a new lifter who allows notifications, I want reminders on at my chosen time on my routine days, so that the first reminder arrives without any more setup.
9. As a new lifter who denies the permission, I want to still land on Today with reminders off, so that a denial never blocks me from starting.
10. As a new lifter who denied, I want nothing to ask me again, so that the app does not nag (a denial is never asked again).
11. As a new lifter, I want Not now to leave reminders off and ask nothing, so that I can skip with no cost.
12. As a new lifter, I want Not now to keep the choice in Settings, so that I can turn reminders on later.
13. As a new lifter who builds my own routines, I want no Reminders step, so that I am not asked about days that do not exist.
14. As a new lifter on Quick start, I want Start training to open the same Reminders step, so that Quick start is the same as the long path.
15. As a new lifter, I want the plan, unit and onboarded flag saved before the Reminders step opens, so that a killed app on that step never loses my plan.
16. As a new lifter who kills the app on the Reminders step, I want to land on Today next time (not Welcome), so that I am not asked to start again.
17. As a new lifter, I want reminders I turned on here to show as on in Settings at the same time, so that there is one setting, not two.
18. As a new lifter, I want to change or switch off those reminders later in Settings, so that this step commits me to nothing.
19. As a new lifter, I want Back on the Reminders step to do nothing harmful, so that I cannot return to a plan that is already saved and create it twice.
20. As a returning lifter on a new phone, I want "I already have Increment" to open a Welcome back screen, so that I know where to restore.
21. As a returning lifter, I want to see whether my Pro purchase was found, so that I know I will not pay twice.
22. As a returning lifter whose Pro is found, I want a clear unlocked state on the row, so that I can move on.
23. As a returning lifter whose Pro is not found, I want a Restore purchase button, so that I can try again, for example with another store account.
24. As a returning lifter while the check runs, I want a checking state, so that I do not read "not found" before it has finished.
25. As a returning lifter whose store cannot be reached, I want the row to say it could not check and offer Restore purchase, so that offline is not mistaken for no purchase.
26. As a returning lifter, I want a Restore from a backup file row, so that my workouts and routines come back.
27. As a returning lifter, I want that row to open the existing file picker and Restore a backup preview, so that restoring works the same everywhere.
28. As a returning lifter who finishes a restore, I want onboarding marked done and Today opened, so that I do not see the questions.
29. As a returning lifter who cancels the picker or the preview, I want to return to Welcome back with nothing changed, so that I can try another file.
30. As a returning lifter, I want Done to open Today even if I restored nothing, so that Pro-only recovery (no backup file) is a complete path.
31. As a returning lifter, I want Done to mark onboarding done, so that Welcome never shows again on this phone.
32. As a returning lifter who restored a backup, I want my reminders to follow the restored setting, so that this feature does not override them.
33. As a returning lifter, I want no Reminders step, so that my restored setup is not changed by a first-run prompt.
34. As a returning lifter, I want Back on Welcome back to return to Welcome, so that I can still choose Get started.
35. As a lifter using VoiceOver or TalkBack, I want the time choices announced as a selected or unselected single choice, so that I can pick a time without seeing it.
36. As a lifter using the largest text size, I want the step and Welcome back to fit, so that nothing is cut off.
37. As a lifter on Android, I want the system Back to behave as Back on each screen, so that it never leaves a half-finished state.

## Implementation Decisions

- **Reminders step is a new onboarding screen outside the tabs**, like Your plan: no tab bar and no in-progress bar. Quick start and Your plan both open it from Start training when the plan has routine days.
- **The plan is saved first.** Start training still runs the one all-or-nothing write (plan, unit, onboarded flag). The flag now flips before the step is shown, so the Reminders step has to sit outside the gate that swaps Welcome's screens for the tabs. The step is therefore a screen the root gate keeps open until the lifter taps Turn on reminders or Not now; the flag being set does not close it. A killed app on the step reopens on Today, not on Welcome (story 16).
- **Skip when there are no routine days.** The step shows only when the plan has at least one routine with days. "I'll build my own routines" (zero routines) goes straight to the Routines tab as it does now.
- **Turn on reminders reuses the existing parts.** It asks permission through the same permission module the rest timer and Settings already use (one ask, a denial is never asked again), then writes the Settings reminder setting on and its time through the existing reminder setting writers, then reschedules reminders. No second reminder setting exists.
- **Time choices:** 7:00 AM (420), 12:00 PM (720), 6:00 PM (1080, the existing default, preselected), and Other (the phone's time picker, as in Settings' reminder time sheet). Other shows the picked time once chosen.
- **Denied permission.** Turn on reminders resolves to "not allowed": reminders stay off, the time is not saved as on, and the lifter goes on to Today. No error, no second prompt.
- **Not now** writes nothing. Reminders stay at their stored default (off, 6:00 PM).
- **Both buttons finish the step** by opening Today. The onboarded flag is already set, so neither button writes it.
- **The tested logic lives in one onboarding module** (seam A): whether the step applies to a plan, what Turn on reminders and Not now write for a given permission answer and time, and what Done on Welcome back writes. Permission and reminder scheduling come in as injected effects, the same way `onboardingStore` takes its effects.
- **Welcome back is a new onboarding screen**, replacing the stand-in on Welcome. "I already have Increment" opens it; Back returns to Welcome.
- **The Pro row has three states plus an error:** checking (the launch check is running), found (Pro unlocked), not found (shows **Restore purchase**), could not check (offline or store error; also offers Restore purchase). The state comes from the existing entitlement check and Restore purchase flow, mapped by one pure decision (seam B); no new purchase logic.
- **Restore from a backup file reuses the existing restore flow** unchanged (picker, then the Restore a backup preview). A successful restore marks onboarding done and opens Today, as today. Cancelling the picker or the preview returns to Welcome back (it returned to Welcome before).
- **Done marks onboarding done and opens Today.** It uses the existing flag-only finish (`finishOnboarding` through the store's `finish`). It changes nothing else: no unit, no routines, no reminders.
- **No schema change and no new column.** The onboarded flag, the reminder settings and the entitlement row already exist.
- **No ADR:** reversible, nothing surprising.

## Testing Decisions

- A good test checks behaviour a lifter can see or that the database holds, not how a module is built: after Turn on reminders with a granted permission at 6:00 PM, the stored setting is on at 1080; after a denial it is off.
- **Seam A, onboarding step logic** (extends `onboarding.ts` and `onboardingStore`): the step applies to a plan with routine days and not to an empty plan; Turn on reminders with permission granted writes on plus the chosen time and reschedules once; with permission denied writes nothing and still resolves; Not now writes nothing; Done on Welcome back sets the flag and nothing else; the flag is already set before the step shows (a second finish does not duplicate the plan).
- **Seam B, Welcome back state** (a pure decision, like `entitlementDecision`): checking, found, not found and could not check map to the row's state and to whether Restore purchase shows.
- **Screens are checked by the owner on both phones, light and dark**, as for features 1 to 3: layout, the permission prompt, the time picker, Back and Android back, the largest text size.
- Prior art: `onboardingStore.test.ts`, `onboarding.test.ts` and `landing.test.ts` for the store and effects pattern; `entitlementDecision.test.ts` and `proSettings.test.ts` for the pure Pro decision; `reminderSetting.test.ts` and `permissionDecision.test.ts` for the reminder and permission parts.

## Out of Scope

- Accessibility pass (feature 5) beyond sensible labels on the new controls.
- Haptics (feature 6), including a selection tick on the time choices.
- The splash screen (feature 7).
- Any change to Settings' reminder card or its time sheet.
- Any change to the restore flow itself (picker, preview, merge rules).
- Any change to how the Pro check or purchase works; only the Welcome back screen reads it.
- Reminder copy, sounds or per-day times.
- Redrawing the design canvas (the owner draws Welcome back and updates Reminders and Quick start).

## Further Notes

- **Open for the owner:**
  - Welcome back and the Reminders step are not on the design canvas yet; build to the map and update `docs/screens.md`, and the owner confirms the layout on the canvas.
  - The copy for the Pro row states (found, not found, could not check) is a first draft for the owner to approve.
  - After a denial the step moves on silently. Decide whether Today should say once that reminders can be turned on in Settings.
  - Whether Other should open the picker immediately or reveal a "Choose a time" row first. The map says the phone's time picker; the build follows Settings' existing time sheet.
- The Welcome back row in `docs/screens.md` and the Reminders row ("Notification permission, asked here") become built-feature rows when this ships. `docs/decisions.md` gets one entry for the gate change (the step sits outside the gate while the flag is already set).
- `docs/product.md` rule: the permission is asked after the plan is shown, never before. This feature is where that rule becomes real; the rest timer's first-rest ask stays for lifters who skip it.
