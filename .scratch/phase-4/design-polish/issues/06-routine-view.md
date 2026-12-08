# 06: Routine view

**What to build:** The Routine screen uses the sub-screen header with the 'Edit' header pill ('Edit routine' label), Sun to Sat day tiles filling the width (training days highlighted, one spoken line 'Trains on Monday and Thursday'), a grey '{n} exercises · Last done {date}' line that hides 'Last done' when the routine was never done, 22dp above 'Exercises', and Start workout pinned in the bottom bar.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 01, 02, 03

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Day tiles use the existing Sunday-first display order
- [ ] 'Last done' comes from Workout history and is hidden when none
- [ ] Start workout sits in the bottom bar and keeps its play icon
- [ ] Typecheck, lint and Jest pass
