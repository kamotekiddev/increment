# Questions: spec

**Status:** built on `feature/questions` (tickets 01 to 05); owner phone check pending (ticket 06)

Phase 4 feature 2 (see `.scratch/phase-4/map.md`). Built on its own branch from `main`, after feature 1 (Onboarding shell and Quick start, merged in PR #39). It ends with something usable on a phone: Get started walks Goal, Experience, Schedule, Equipment and Units, and the lifter's unit choice reaches Today.

> **Temporary by design.** Feature 2 ships before the plan generator (feature 3), so two things in it are stand-ins that feature 3 replaces:
> 1. **Units' Continue opens Quick start**, because Your plan doesn't exist yet. Feature 3 points it at Your plan.
> 2. **The plan is still the hard-coded Starter plan.** Goal, Experience, Schedule and Equipment are collected and held, but nothing builds a plan from them yet. Only the unit takes effect. Feature 3 reads the draft and generates the plan.

## Problem Statement

A new lifter who taps Get started today gets a one-size-fits-all plan. Welcome opens Quick start, which lists four defaults they cannot change and a plan they did not ask for. They cannot say what they want to train for, how long they have lifted, how many days they can train, or what equipment they have. The Quick start rows and "Answer the questions instead" are drawn without a destination, because the questions do not exist.

## Solution

Get started opens five question screens, one per answer, drawn on the design canvas (`OnbGoal`, `OnbExperience`, `OnbSchedule`, `OnbEquipment`, `OnbUnits`):

| # | Question | Choice |
|---|---|---|
| 1 | Goal | Build muscle, Get stronger, Stay fit and healthy, Lose fat (pick one) |
| 2 | Experience | Just starting, Some experience, Experienced (pick one) |
| 3 | Schedule | 2 to 6 days a week, plus which days (a week picker) |
| 4 | Equipment | Full gym, Home gym with a barbell, Dumbbells only, Bodyweight only (pick any) |
| 5 | Units | Kilograms or Pounds |

Every screen has a progress bar ("Step 1 of 5" and so on), Back, Skip and a Continue button. Each question opens with its Quick start default already chosen, so Continue always works. Skip on any screen goes to Quick start with the defaults. After Units, Continue opens Quick start, which now shows the lifter's answers and the unit they picked. Nothing is saved until Start training.

## User Stories

1. As a new lifter, I want Get started to open a short set of questions, so that the app can fit my plan to me.
2. As a new lifter, I want one question per screen, so that each choice is easy to make on a phone.
3. As a new lifter, I want a progress bar showing "Step 2 of 5", so that I know how much is left.
4. As a new lifter, I want the Goal question to offer Build muscle, Get stronger, Stay fit and healthy and Lose fat, each with a one-line description, so that I know what each one means.
5. As a new lifter, I want only one Goal to be selectable at a time, so that my choice is clear.
6. As a new lifter, I want the Goal screen to open with Stay fit and healthy selected, so that I can tap Continue without choosing.
7. As a new lifter, I want the Experience question to offer Just starting (less than 6 months), Some experience (6 months to 2 years) and Experienced (more than 2 years), so that I can place myself honestly.
8. As a new lifter, I want the Experience screen to open with Just starting selected, so that I can go on without choosing.
9. As a new lifter, I want a note on Experience that new lifters can add weight almost every session and it slows down as I get stronger, so that I understand why my answer matters.
10. As a new lifter, I want to pick how many days a week I can train, from 2 to 6, so that the plan fits my week.
11. As a new lifter, I want the Schedule screen to open on 3 days, Mon, Wed, Fri, so that a sensible week is already set.
12. As a new lifter, I want tapping a number of days to tick sensible days for it (2: Mon, Thu; 3: Mon, Wed, Fri; 4: Mon, Tue, Thu, Fri; 5: Mon to Fri; 6: Mon to Sat), so that I don't tick them one by one.
13. As a new lifter, I want to tick and untick individual days, so that the plan lands on the days I can actually train.
14. As a new lifter, I want the day count to follow the days I tick, so that the number and the picker never disagree.
15. As a new lifter, I want to be unable to tick fewer than 2 or more than 6 days, so that I can't make a week the app can't plan.
16. As a new lifter, I want a hint under the days naming the split that suits my day count (for example "3 days a week suits a Full body A/B split."), so that I understand what I am heading for.
17. As a new lifter, I want the hint to change as I change the day count (2 and 4 days: Upper/Lower; 3: Full body A/B; 5 and 6: Push/Pull/Legs), so that it is always true.
18. As a new lifter, I want the Equipment question to let me tick several options, so that a home gym with dumbbells counts as both.
19. As a new lifter, I want Equipment to open with Full gym ticked, so that I can go on without choosing.
20. As a new lifter, I want to untick everything on Equipment and still continue, so that I'm not stuck if none fits (it counts as Full gym).
21. As a new lifter, I want a Units question with Kilograms and Pounds, each showing a plate size (20 kg plates, 45 lb plates), so that I pick what my gym uses.
22. As a new lifter, I want Units to open on Kilograms, so that I can go on without choosing.
23. As a new lifter, I want Back on every question to return to the previous one with my answers kept, so that I can correct a choice.
24. As a new lifter, I want Back on Goal to return to Welcome, so that I can still choose "I already have Increment".
25. As an Android lifter, I want the system back button to behave like Back, so that I can move through the questions the way I expect.
26. As a new lifter, I want Skip on any question to go to Quick start, so that I can leave the questions at any point.
27. As a new lifter, I want Skip to discard the answers I gave so far, so that Quick start shows the plain defaults and is predictable.
28. As a new lifter, I want Continue on Units to open Quick start, so that I see my answers before I start.
29. As a new lifter coming through the questions, I want Quick start to show my own answers in place of the "Default" tags, so that I can tell they are mine.
30. As a new lifter, I want the Units I picked to be the kilograms / pounds choice already selected on Quick start, so that I don't pick it twice.
31. As a new lifter who picked pounds, I want Start training to save pounds, so that my first workout shows the right unit.
32. As a new lifter on Quick start, I want to tap a row (Goal, Experience, Schedule or Equipment) to change that answer, so that "Tap any of them to change it" is true.
33. As a new lifter on Quick start, I want "Answer the questions instead" to open Goal, so that I can switch from defaults to the questions.
34. As a new lifter who went Skip, then "Answer the questions instead", I want to begin again from Goal with the defaults preselected, so that nothing stale is shown.
35. As a new lifter, I want nothing saved while I answer, so that leaving a screen creates no routines and no unit.
36. As a new lifter who kills the app mid-questions, I want to start again at Welcome, so that I never land in a half-set-up app.
37. As a new lifter, I want the question screens to look right in light and dark, so that they match my phone.
38. As a new lifter, I want the tab bar and in-progress bar hidden on the questions, so that I can't wander into an empty app.
39. As a new lifter, I want 44 pt targets on every choice, day and button, so that nothing is hard to tap.
40. As a new lifter using a screen reader, I want each choice announced as selected or not, and the progress announced as "Step 3 of 5", so that I can answer without seeing the screen.
41. As the owner, I want all answers held in one draft with one default set, so that feature 3's generator reads a single object.
42. As the owner, I want the Schedule rules (count and days in step, 2 to 6, default days per count, hint per split) in pure code, so that they are tested without a screen.
43. As the owner, I want the Quick start defaults defined once and shared by Quick start and the questions, so that the two can never disagree.
44. As the owner, I want the draft to write nothing to the database, so that only Start training saves.
45. As the owner, I want the Quick start defaults to equal a draft with no answers, so that skipping and answering all the defaults give the same result.
46. As the owner, I want a lifter who finished onboarding never to see the questions again, so that the flow runs once.

## Implementation Decisions

- **Same module, one new piece: the questions draft.** The existing onboarding module gains a pure "questions draft": the answers so far, the defaults, and the rules for changing them. It is the only place that knows the defaults and the Schedule rules. Screens render it and call its changes; they never compute an answer. Interface (names indicative):
  - a draft type holding Goal, Experience, a set of Schedule days, a set of Equipment options and Units;
  - `defaultDraft()`: Stay fit and healthy, Just starting, Mon + Wed + Fri, Full gym, kg (the Quick start defaults, defined once);
  - setters for Goal, Experience, Units and Equipment (toggle one option);
  - `setScheduleCount(draft, n)`: sets the default days for `n` (2: Mon, Thu; 3: Mon, Wed, Fri; 4: Mon, Tue, Thu, Fri; 5: Mon to Fri; 6: Mon to Sat);
  - `toggleScheduleDay(draft, day)`: ticks or unticks a day, refused (draft unchanged) if it would leave fewer than 2 or more than 6;
  - `scheduleCount(draft)`: the number of ticked days (the number buttons show this, so they cannot disagree with the picker);
  - `splitFor(days)`: Upper/Lower for 2 and 4, Full body A/B for 3, Push/Pull/Legs for 5 and 6; and the hint text built from it ("{N} days a week suits a {split} split.").
- **The draft is held in memory only**, in a store alongside the onboarding store, reset when onboarding finishes and when Skip is tapped. It writes nothing. Killing the app discards it, so the flow restarts at Welcome as in feature 1.
- **Defaults preselected, no "unanswered" state.** Every question opens with its default chosen. Equipment is the one multi-select and may end empty; an empty Equipment set means Full gym (feature 3 applies that rule, the draft stores what was ticked).
- **Days are stored as a set of weekdays**, with the same Monday-first weekday numbering the routine days use, so feature 3 can hand them straight to the routine creation functions. The count is derived, never stored.
- **Flow and routing (all outside the tabs, like Welcome and Quick start; one stack):**

| From | Continue | Back | Skip |
|---|---|---|---|
| Welcome, Get started | Goal | | |
| Goal | Experience | Welcome | Quick start |
| Experience | Schedule | Goal | Quick start |
| Schedule | Equipment | Experience | Quick start |
| Equipment | Units | Schedule | Quick start |
| Units | Quick start (temporary; feature 3: Your plan) | Equipment | Quick start |

  Get started now opens Goal (it opened Quick start in feature 1). "I already have Increment" is unchanged (Restore flow; feature 4 opens Welcome back).
- **Skip** clears the draft to the defaults and opens Quick start. Back on Quick start returns to the screen Skip came from; the draft is already cleared, so it shows defaults wherever the lifter returns. Exception (added in review): a question opened from a Quick start row, then Skip, returns to that Quick start and keeps the draft, so a unit or answer picked there is not lost.
- **Quick start changes (feature 1 left these off):**
  - the four Default rows get chevrons and open their question; Continue then follows the normal order to the end and returns to Quick start;
  - "Answer the questions instead" is shown and opens Goal;
  - a row that came from an answered draft shows the answer without the "Default" tag; with no answers (reached by Skip, or straight from Get started in an old path) the tag stays;
  - the kg / lb choice starts on the draft's unit instead of a fixed kilograms;
  - **Start training** passes that unit to `finishQuickStart` exactly as before and still writes the one hard-coded Starter plan.
- **"Default" tag rule:** a draft counts as answered once the lifter has reached Quick start through Units' Continue. A draft cleared by Skip is not answered.
- **Layout from the canvas** (source of truth for look, copy and order): a header row with Back, a 5-segment progress bar and Skip; a 30 pt title; one muted line; the choices as full-width cards (icon tile, title, description, a check or radio on the right); Schedule uses a 5-button count grid and a 7-button week row; Units uses two large squares (kg, lb); a fixed Continue button at the bottom over a fade. The Experience and Schedule and Units screens carry the info note shown in the frames.
- **Copy from the canvas** is used as drawn for titles, descriptions and notes, except the Schedule hint, which follows the map and is built per split (see Further Notes). Tokens come from the design system; no literals.
- **Schema:** none. No migration, no new column, nothing in the backup file. The draft is not lifter data.
- **Docs in the same change:** `docs/screens.md` rows for Goal, Experience, Schedule, Equipment and Units, and the changed Quick start and Welcome rows (Get started now opens Goal); `docs/architecture.md` (the draft and where it lives); `docs/decisions.md` (the Schedule rules, Skip discards answers, the draft is memory only, the two temporary stand-ins). No ADR: reversible and nothing surprising.
- **Canvas:** the Phase 4 canvas notes still stand (the owner updates it). This work does not edit the canvas.

## Testing Decisions

- A good test checks behavior through the onboarding module's draft, never a screen, and never mocks the database. It matches how feature 1's onboarding module is tested.
- **The one seam** is the onboarding module: the questions draft (`defaultDraft`, the setters, the Schedule functions, `splitFor` and the hint text) plus the existing `finishQuickStart` against `createTestDb()`.
- Cases to cover:
  - `defaultDraft` equals the Quick start defaults (Stay fit and healthy, Just starting, Mon + Wed + Fri, Full gym, kg), and the Quick start screen's defaults are read from it;
  - changing one answer changes only that answer; Goal, Experience and Units are single-choice;
  - Equipment toggles any option on and off, and may end empty;
  - `setScheduleCount` gives the listed default days for each of 2 to 6, and `scheduleCount` reads back the same number;
  - `toggleScheduleDay` ticks and unticks, the count follows, and it refuses (draft unchanged) at 2 days unticking one and at 6 days ticking one;
  - a count change after hand-ticked days replaces the days with that count's defaults;
  - `splitFor` returns Upper/Lower for 2 and 4, Full body A/B for 3, Push/Pull/Legs for 5 and 6, and the hint text matches ("3 days a week suits a Full body A/B split.");
  - Skip (reset) returns the default draft whatever was answered;
  - the draft writes nothing: after any number of changes the database is unchanged and `isOnboarded` is false;
  - `finishQuickStart("lb")` with a draft that picked pounds saves lb (and kg for kg), with the same plan as before.
- Prior art: `onboarding.test.ts` and `onboardingStore.test.ts` (the existing seam), `quickStartText.test.ts` (pure text), `unitSetting.test.ts` (unit writes).
- Not tested in Jest: the five screens and the real flow. The owner checks them by hand on an iOS and an Android phone: Get started through all five, Back at each step, Skip at each step, Android back, killing the app mid-questions, picking pounds and starting, light and dark.

## Out of Scope

- The plan generator, the 28 exercise lists and Your plan (feature 3). The Starter plan stays hard-coded, so Goal, Experience, Schedule and Equipment change nothing the lifter gets yet.
- Saving the answers anywhere. They live in memory until feature 3 uses them.
- The Reminders step and Welcome back (feature 4).
- The accessibility pass and haptics (features 5 and 6). Normal labels and 44 pt targets follow the app's usual rules.
- Editing answers after onboarding, and showing the questions again from Settings.
- Updating the design canvas.
- A different Skip in the first run (keeping the answers already given; only the Quick start row case keeps them) and a custom day picker beyond the seven weekdays.

## Further Notes

- **Schedule hint conflict:** the canvas frame says "3 days a week suits a Push, Pull, Legs split." The map decided Full body A/B for 3 days (and the split table for the others). This spec follows the map and builds the hint per split. The owner should fix the frame when updating the canvas for Phase 4.
- **Schedule behavior is my call, not the canvas's:** the frames show both a day count and a day picker but not how they relate. I chose: the count follows the ticked days, a count tap sets that count's default days, and the range is 2 to 6. The owner can veto this at spec review.
- **Skip drops answers** (rather than keeping what was already answered and defaulting the rest). Chosen because it matches the Glossary's "Quick start: default answers" and keeps the screen predictable. Reversible later.
- **Visible wart until feature 3:** a lifter who ticks Bodyweight only or picks Get stronger still gets the same Full gym Full body plan on Quick start. The rows show their answers, the plan rows don't match them. Accepted as temporary; the plan rows could carry a note, left to the owner.
- **Progress bar** has 5 segments (Goal to Units), and the frame for Your plan has none. The Reminders step (feature 4) comes after Start training, outside the 5.
- Tickets are not written yet. Next step is `/to-tickets` on this spec.
