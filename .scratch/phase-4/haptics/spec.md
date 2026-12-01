Status: built on `feature/haptics` (tickets 01 to 06); owner phone check pending (ticket 07)

# Haptics (Phase 4, feature 6)

## Problem Statement

A lifter in the gym taps with chalky hands, often with the phone on a bench or in a pocket. Today the only touch feedback in Increment is one success buzz when a rest reaches zero. Checking a set, finishing a workout, answering an Offer and choosing an onboarding answer all make no physical sound, so the app feels flat next to the apps lifters compare it with. The destructive actions (Discard workout, Delete everything) also give no physical warning that the tap cannot be undone.

## Solution

Add short, consistent haptic feedback to the moments that matter, in three strengths, and nothing else:

- A **light tap** when a lifter checks a set (and unchecks it), and when they tap Stay on an Offer.
- A **success** buzz when a rest reaches zero (as now), when they confirm Finish, and when they tap Go up on an Offer.
- A **selection tick** when they choose an answer in onboarding (goal, experience, schedule days, equipment, units, reminder time) and when they choose in a picker.
- A **warning** when they confirm Discard workout or Delete everything.

There is no new setting. The phone's own haptics setting (iOS System Haptics, Android touch feedback) decides whether anything is felt; the app never adds a switch of its own.

## User Stories

1. As a lifter, I want a light tap when I check a set, so that I know the tap registered without looking at the screen.
2. As a lifter, I want the same light tap when I uncheck a set, so that fixing a mistake feels as certain as logging.
3. As a lifter, I want a tap only when a set's state really changes, so that a refused check (a blank weight) does not feel like success.
4. As a lifter, I want a success buzz when my rest reaches zero, so that I know to lift again with the phone in my pocket.
5. As a lifter, I want no rest buzz when the rest ended while the app was away or when I tapped Skip myself, so that the buzz keeps meaning "your rest just ended".
6. As a lifter, I want a success buzz when I confirm Finish, so that ending the workout feels like an achievement.
7. As a lifter, I want no success buzz when Finish turns out to be a discard (nothing was logged), so that a thrown-away workout does not feel like a win.
8. As a lifter, I want a success buzz when I tap Go up on an Offer, so that accepting a heavier target feels like a step forward.
9. As a lifter, I want a quieter light tap when I tap Stay, so that staying put feels acknowledged but not celebrated.
10. As a lifter, I want one haptic per Offer answer, even if I double-tap, so that the phone does not buzz twice.
11. As a new lifter in onboarding, I want a selection tick when I pick a goal, experience level or unit, so that each answer feels firm.
12. As a new lifter, I want a tick when I switch each Schedule day on or off and when I change the days-a-week count, so that the picker feels like a physical control.
13. As a new lifter, I want a tick when I tick or untick an Equipment option, so that multi-select feels responsive.
14. As a new lifter, I want a tick when I choose a reminder time, including Other, so that the Reminders step matches the rest of onboarding.
15. As a lifter, I want a tick when I choose an option in a picker (rule choices, Jump, exercise and day pickers, reminder time in Settings), so that choosing feels the same everywhere.
16. As a lifter, I want no tick when I tap the choice that is already selected, so that nothing buzzes when nothing changed.
17. As a lifter, I want a warning buzz when I confirm Discard workout, so that I feel that it cannot be undone.
18. As a lifter, I want a warning buzz when I confirm Delete everything, so that the most destructive action in the app feels serious.
19. As a lifter, I want no warning when I cancel (Keep training, Cancel), so that backing out feels safe.
20. As a lifter, I want no haptics on ordinary buttons such as Back, Save and tab switches, so that the few buzzes I feel each mean something.
21. As a lifter who turned off system haptics on my phone, I want Increment to stay silent too, so that one phone setting rules everything.
22. As a lifter on a phone or simulator without a haptic motor, I want the app to work normally without errors, so that a missing motor never breaks logging.
23. As a lifter, I want haptics to never delay or block a tap, so that logging a set stays instant.
24. As an Android lifter, I want the same moments to give feedback with the closest feel my phone offers, so that the app does not feel like a second-class port.
25. As a lifter using VoiceOver or TalkBack, I want haptics not to change what is announced, so that feedback stays an extra and not a replacement.
26. As the owner, I want the whole mapping from moment to strength in one place, so that tuning a feel or adding a moment is a one-line change.
27. As the owner, I want a test that fails if a moment loses its haptic or gets the wrong strength, so that a later refactor cannot silently remove it.

## Implementation Decisions

- **One haptics module** owns the mapping from a named moment to a strength. Screens never call the haptics library directly and never choose a strength; they report the moment, and the module decides. The existing direct call on the live workout screen (rest zero) moves behind it.
- **Moments and strengths** (the full list, nothing else gets a haptic):

  | Moment | Strength |
  |---|---|
  | Set checked or unchecked (state really changed) | Light tap |
  | Rest reaches zero, when the existing rule says buzz | Success |
  | Finish confirmed (a finish, not a discard) | Success |
  | Offer: Go up | Success |
  | Offer: Stay | Light tap |
  | Onboarding or picker choice changed | Selection tick |
  | Discard workout confirmed (live workout and the Finish-discard path) | Warning |
  | Delete everything confirmed | Warning |

- **Moments report at the point of decision**, after the app has decided the action took effect: the set toggle after the refused check is ruled out, Finish after the discard-or-finish branch is known, Offer after the once-only guard, choices only when the selected value actually changes.
- **Fire and forget.** A haptic call is never awaited, never throws into the caller and never delays navigation or a database write. A device without a motor, a simulator or a failing call is swallowed.
- **No setting.** The phone's own haptics setting decides what is felt. Nothing is stored, no row is added to Settings and no database change is needed.
- **Selection tick scope.** Onboarding: Goal, Experience, Schedule (days-a-week count and each day), Equipment, Units and the Reminders time choices. Pickers: the choices in the rule panel and Jump choices, the Repeat-on day picker, the exercise picker and the Settings reminder time choices. Ordinary action buttons (Continue, Skip, Back, Save, tabs) get nothing. The owner may trim this list after the phone check.
- **Platform.** One mapping for both platforms using the Expo haptics module's impact, notification and selection feedback; the module is already installed. Check the SDK 58 docs for the current API before writing code, as the project rules require.
- **Shared components.** Where a choice row or chip is a shared component, the tick belongs in that component's change handler so every user of it gets it; where each screen builds its own row, each screen reports the moment.
- **Docs.** `docs/architecture.md` (rest timer extras row), `docs/screens.md` and the map's feature 6 status are updated to describe the built behaviour; `docs/decisions.md` records that there is no haptics setting and why.

## Testing Decisions

- A good test checks what the lifter would feel, not how the code is arranged: given the moment "Offer: Go up", a success was requested once; given "set unchecked while the weight is blank (refused)", nothing was requested.
- **One seam: the haptics module.** The module takes the phone's haptics library through a small adapter, like the store adapter used for purchase tests, so tests use a fake adapter that records requested strengths. The tests drive the moment-level interface and assert the recorded strengths.
- Behaviours covered at that seam: every row of the moment table maps to its strength; a call that throws or an adapter that is missing is swallowed and the caller still returns; the module never returns a promise a caller must await.
- Decisions that live in existing pure code stay tested where they are and are not retested through the haptics module: the "buzz or not" rest rule (rest expiry), the finish-or-discard check, the refused set check, the once-only Offer guard. The wiring from a screen to the module is checked by the owner on the phones.
- **Screens are checked by the owner on both phones**, with system haptics on and off: each moment in the table feels as listed, nothing extra buzzes, and silence follows the phone setting.
- Prior art: `fakeProStoreAdapter.ts` and its tests for the fake-adapter pattern; `restAway.test.ts` and `restTimer.test.ts` for the rest buzz rule; `finishCheck.test.ts` and `markDone.test.ts` for the finish and set-check decisions.

## Out of Scope

- A haptics on/off setting in Settings.
- Haptics on the rest timer's Add or Remove seconds buttons, the weight and reps inputs, tab switches, Back, Save, Skip, Continue and every other button not in the table.
- Different haptic patterns per platform, custom vibration patterns or intensity choices.
- Sound effects.
- Audio or haptic changes to the rest-over notification.
- New screens, copy or accessibility labels (feature 5 covers labels).
- The splash screen (feature 7).

## Further Notes

- **Open for the owner after the phone check:**
  - Whether the selection tick on every picker choice (rule panel, exercise picker, Settings time choices) is too much, or whether it should be limited to onboarding.
  - Whether unchecking a set should be silent instead of a light tap.
  - Whether Stay's light tap should be removed so Offer answers are Go up only.
- The map's wording "a selection tick on onboarding and picker choices" is the source for the tick scope; the exact list above is this spec's reading of it.
- Android's closest equivalents to light impact and selection are coarser than iOS; "the closest feel my phone offers" is accepted, not tuned per device.
- Phase 4's gate (install to first logged set in under 3 minutes) is checked after feature 7; haptics does not affect it.
