# 17: Live workout set undo

**What to build:** Tapping a done set's check returns it to 'not done' with its weight and reps kept, stops and dismisses the rest timer if that tick started it, and reverts the progress segment and Next state. Records are only evaluated at finish.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 16

**Status:** resolved

## Acceptance criteria

- [x] Undo restores the set and keeps values
- [x] Rest timer started by that tick stops
- [x] Segment and Next colour revert when it was the last checked set
- [x] Covered by pure workout-state tests
- [x] Typecheck, lint and Jest pass
