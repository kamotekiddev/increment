# 12: Workout history and Past workout

**What to build:** Title is 'Workout history'. Rows use a date tile (weekday above day number), min 64dp, '{n} exercises · {mins} min' and a record tag ('3 records'), with month headers showing 'November 2026 · 5 workouts' and a full spoken row. The empty screen adds a 'Go to Today' button. Past workout shows a grey 'Thu, 12 Nov · 48 min · 5 exercises' line, a Hit target / Below target legend, per-set descriptions ('Set 3, 62.5 × 7, below target'), 'Target 62.5 kg × 8', and a 'New record' tag after each exercise that set one.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 01, 03

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Row, month header and set descriptions come from tested pure builders
- [ ] Go to Today opens Today
- [ ] Typecheck, lint and Jest pass
