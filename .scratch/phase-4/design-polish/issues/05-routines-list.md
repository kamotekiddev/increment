# 05: Routines tab single-column list

**What to build:** Routines is one white card of rows (min 72dp) showing the name and '{days} · {n} exercises' with a chevron; the whole row opens the routine. A routine with a workout in progress shows an accent dot and 'In progress' then its days. A Locked routine (past the 3 oldest without Pro) has a grey name, a lock and Pro tag, and opens the locked Edit routine. 'New routine' is text only and, for a free lifter at the 3-routine limit, shows the Pro tag and opens the limit pop-up.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 03

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Row text, in-progress and locked variants come from one tested pure builder
- [ ] Spoken labels match the log
- [ ] With 4 routines and no Pro exactly 1 row is locked
- [ ] Limit pop-up opens at the free limit including after a refund; Pro lifters never see the tag
- [ ] Typecheck, lint and Jest pass
