# 07: Docs and phone check

**What to build:** The docs describe the built feature. `docs/architecture.md` (the rest timer extras row now names the haptics module), `docs/screens.md`, `docs/decisions.md` (no haptics setting and why; the tick scope; the calls left open for the owner: tick scope on pickers, silent uncheck, Stay's tap) and the feature 6 status in `.scratch/phase-4/map.md`. A phone checklist for the owner on both phones with system haptics on and off: each moment in the spec's table feels as listed, nothing extra buzzes, and silence follows the phone setting.

**Blocked by:** 02, 03, 04, 05, 06

**Status:** resolved (docs built; the owner phone check below is still to do)

- [x] Docs and map match what was built
- [x] Open owner decisions are listed (`docs/decisions.md`, "Open after feature 6")
- [x] Phone checklist written for iOS and Android, haptics on and off
- [x] Typecheck and tests pass; graphify-out does not exist, so no `graphify update .`

## Owner phone check

Run the whole list twice on each phone. **On:** iPhone Settings, Sounds & Haptics, System Haptics on; Android Settings, Sound and vibration, Touch feedback (or Vibration feedback) on, and ring or vibrate mode not silent. **Off:** the same switch off. Use a fresh install (or Delete all data) so onboarding shows. Tick each line; write anything odd under Comments with the screen and the phone.

### A. Haptics on (iPhone, then Android)
Light tap = short soft knock; success = a firmer double buzz; selection = the faintest tick; warning = a heavier double buzz.
- [ ] Welcome, Get started: nothing. Goal: choose a card, selection tick; tap the selected card again, nothing. Same for Experience and Units (kg, lb).
- [ ] Schedule: each count 2 to 6 ticks once, the selected count is silent; each day ticks when it switches on or off; trying a seventh day or going below two days is silent (the refusal notice only).
- [ ] Equipment: ticking and unticking each option ticks every time.
- [ ] Continue, Skip and Back on every onboarding step: nothing.
- [ ] Reminders: each of 7:00 AM, 12:00 PM and 6:00 PM ticks when it was not selected, silent when it was; Other opens the time sheet silently; moving the spinner ticks per changed minute or hour; Save is silent (the spinner already ticked the choice). Note whether iOS doubles the tick on the spinner (owner decision 4).
- [ ] Live workout, check a set with a weight and reps: light tap. Uncheck it: light tap (owner decision 2). Tap the check with the weight blank: refused, nothing.
- [ ] Rest: let it run to zero with the app open on the workout: success. Skip it: nothing. Let it end with the phone locked or the app away, then reopen: nothing. Add and Remove seconds: nothing.
- [ ] Typing in weight and reps, tab switches, Back: nothing.
- [ ] Finish a workout with sets logged, confirm: success, then the Offer. Finish with nothing logged (the discard prompt), confirm: warning, no success. Cancel or Keep training on either sheet: nothing.
- [ ] Discard workout from the live screen, confirm: warning. Keep training: nothing. Start another routine while a workout is in progress and choose discard and start: warning.
- [ ] Offer: Go up gives success; Stay gives a light tap (owner decision 3). Double-tap either button quickly: one haptic only.
- [ ] Routine screen: each overload rule choice and each Jump chip ticks when it was not selected, silent when it was; each Repeat on day ticks on every tap; Save, Close and Cancel are silent.
- [ ] Progress: choosing a different exercise in the picker ticks; choosing the current one is silent.
- [ ] Settings, Reminder time: the spinner ticks on a changed time, Save and Cancel are silent. The Deload switch and the other switches: nothing.
- [ ] Your data, Delete all data: typing the confirmation and confirming gives a warning; Cancel gives nothing.
- [ ] Nothing else buzzes anywhere (walk Today, Routines, Library, Progress, History, Settings, Paywall).
- [ ] Logging a set feels instant: the haptic never delays the tick of the check or the next screen.

### B. Haptics off (iPhone, then Android)
- [ ] Repeat the moments in A (a set check, rest zero, Finish, Discard, Offer Go up and Stay, a Goal choice, a rule choice, Delete all data). The app is completely silent and works normally, with no error.
- [ ] Turn the setting back on without restarting the app: the haptics return.

### C. Platform feel
- [ ] Android: note whether any of the four feels the same as another (light tap versus selection tick); that is accepted (owner decision 5).
- [ ] Simulator or a phone without a motor (if you have one): the app works with no error.

## Comments
