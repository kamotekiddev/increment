# 10: Settings and Your data

**What to build:** Settings always has the Reminders section between Workout and Data (switch, Time row, note), and the note lists the real training days from the routines. The scrolled header has no back arrow. The default rest stepper uses drawn − and + in 40dp buttons and reads 'Default rest 1 minute 30 seconds'. The free Pro row adds 'Unlimited routines, charts and backups'. 'Back up and move phones' shows the Pro tag for free lifters (still opens Your data); Your data's Automatic backups and Export progress use the shared Pro tag. This supersedes the settings-redesign decision of no Pro tag on that row.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 02, 03

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Reminder line built from the schedule via the existing day-note builder, with tests
- [ ] Pro tag only for free lifters with the ', a Pro feature' label
- [ ] Stepper spoken value is correct
- [ ] Typecheck, lint and Jest pass
