# 11: Personal records and All records

**What to build:** Every record list uses the shared 56dp record row: name, date with weekday ('Thu, 12 Nov') and the New tag after it, value with unit ('62.5 kg × 8', '79 kg', '10 reps', grey '–' when empty). Section is 'Personal records', wording 'Estimated 1-rep max', and All records says '14 records · 3 new' counting New tags correctly. 'See all' labels follow the log. Progress and All records keep sharing one calculation.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 03

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Record row text and the new-count come from tested pure builders
- [ ] Row ends with ', new record' in its spoken label
- [ ] Muscle chips use the shared chip row
- [ ] Typecheck, lint and Jest pass
