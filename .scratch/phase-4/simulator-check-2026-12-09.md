# Simulator pass, 2026-12-09 (before the owner phone checks)

Run by Claude on the iPhone 16 Pro simulator (iOS 18.3) and the Android emulator (a dev build, Metro on localhost). This does **not** replace the phone checks: the tickets stay open. It covers what a simulator can show.

**How far it could go.** Android was driven end to end with `adb` taps. iOS could not be tapped (the simulator runs headless and `idb` taps are refused on this Xcode), so iOS was checked with deep links, launches, screenshots and the accessibility tree only.

## Passed (Android unless noted)

| Ticket | Check | Result |
|---|---|---|
| onboarding-shell 04 | Fresh install shows Welcome (iOS and Android) | pass |
| onboarding-shell 04 | Killing the app on a question and reopening starts at Welcome | pass |
| onboarding-shell 04 | Get started, five questions, Your plan, Start training, Today | pass |
| onboarding-shell 04, questions 06 | Pounds picked on Units shows `lb` in the first workout | pass |
| questions 06 | Back keeps the answer; Android Back on Goal returns to Welcome | pass |
| questions 06 | Schedule: the count follows the ticked days, the split hint changes (3 Full body A/B, 4 Upper/Lower, 5 and 6 Push/Pull/Legs), "6 days is the most.", never below 2 | pass |
| plan-generator | Your plan shows the answers ("Get stronger · Some experience · Full gym · lb") and the week | pass |
| reminders 06 | Reminders step shows four time choices; Turn on reminders then Don't allow moves on to Today; Allow also lands on Today | pass |
| reminders 06 | Largest text (200%) in dark: Welcome, Goal, Schedule, Units, Your plan and Reminders fit | pass |
| splash 04 | Splash in dark on iOS, in light and dark on Android: mark centred and not cut off; hands over to Welcome on a fresh install | pass |
| onboarding-shell 04, questions 06 | iOS by Maestro: onboarding to Today; Schedule limits; Back keeps the answer | pass |
| dark mode 07 | iOS by Maestro: Appearance Light, Dark, System by tap; Dark survives an app restart | pass |
| dark mode 07 | Today, Library, Progress and Settings in dark on iOS; Settings and the onboarding screens in dark on Android; Appearance forcing Light, Dark and System | pass |

## Not covered (need a phone or a person)

- VoiceOver and Reduce motion.
- TalkBack and VoiceOver wording (the accessibility tree shows names and roles, not speech).
- Haptics (a simulator cannot buzz).
- Welcome back: restoring a real `.increment` file and the Pro-found path.
- "Update over the previous build keeps everything" (needs an older build installed).
- Android 12+ system splash on a real phone; the database-failure splash case; a rest-over notification arriving on time.
- iOS splash in light was not captured.

## Found

1. **Android, 200% font size: the bottom tab labels clip** ("Routin…", "Progre…", "Setti…" in dark Settings). Layout elsewhere held. Check whether this is acceptable at the largest size, or give the tab labels a smaller cap.
2. **Dev builds: the "Open debugger to view warnings" banner covers the bottom buttons** (Get started, Continue) and swallows taps until dismissed. It comes from existing require cycles in `src/reminders`, not from dark mode. It does not appear in a release build.
3. **Dev build only, unverified in a release build:** changing the system font size while the app is open produced a red "configured linking in multiple places" error (a second root mounted). Restarting the app after the change was clean. If it also happens in a release build it is a real bug (check that `fontScale` is in the Android activity's `configChanges`).
4. **iOS, largest accessibility text (AX-XXXL) in dark: layout breaks.** On Schedule the title runs under Continue and "Skip" wraps one letter per line; on Reminders the heading is clipped behind "Turn on reminders". On Today the tab labels truncate to "T…", the day strip wraps onto two rows, and the routine card sits under the tab bar so Start cannot be tapped. Colours are right throughout. This is the extreme end of the scale, not the default large sizes. Decide whether to cap text scaling (`maxFontSizeMultiplier`) on the tab labels, day strip and headings, or accept it. Not caused by dark mode.

## Fixes (branch `fix/large-text-and-cycles`)

1. **Android tab labels at 200%:** tab labels now scale at most 1.3x. Re-checked on the emulator at 200%: Today, Library, Routines, Progress, Settings all show in full.
2. **Dev banner:** the `routines` ↔ `reminders` import cycle is gone. `refreshReminders` is now a small file with no app imports; the work moved to `runRefresh.ts`, registered once from the root layout. (Other cycles outside `src/reminders` were not hunted.)
3. **Linking error after a font-size change:** not changed. Android restarts the activity on a font-size change by default (the generated manifest does not list `fontScale`), so the error looks like a dev-client artefact. Still unverified in a release build.
4. **iOS largest text:** `Text` caps scaling by variant (headings, titles, numerals 1.5x; the rest 2x); the week strip caps at 1.3x; onboarding footers that sit over a scrolling screen now have a solid backing. Re-checked on iOS at AX-XXXL in dark: Schedule, Reminders and Today fit, tabs read in full, Start workout is reachable.
