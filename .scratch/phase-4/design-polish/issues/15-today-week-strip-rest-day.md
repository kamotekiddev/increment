# 15: Today week strip, deck dots and Rest day card

**What to build:** The week strip is one TalkBack item per day ('Thursday 12, today, workout planned'). Routine cards show '{n} exercises' with pagination dots under them (16×6dp accent pill for the current, 6dp grey for the rest, hidden for one routine, 'Routine {n} of {total} today, swipe for the next'), 16dp before 'In this workout'. Rest day shows a white 190dp card with the progress readout and a segmented bar from the schedule, and a tappable 'Next: Push day A' row opening the routine.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Labels and dots rule come from tested pure builders
- [ ] Weekly done-of-planned still derived from the schedule
- [ ] Rows are 48dp with a 24dp gap under the strip
- [ ] Typecheck, lint and Jest pass
