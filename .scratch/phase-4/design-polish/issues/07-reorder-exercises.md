# 07: Reorder exercises

**What to build:** Reorder uses the editing header with ✕ (asks to discard if the order changed) and a 'Done' header pill, a helper line, position numbers, a 6-dot handle in a 44dp target, the dragged row's number in accent, and TalkBack 'Move {exercise}, position {n} of {total}' with Move up and Move down actions. It lists the routine's real exercises.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 03, 04

**Status:** resolved

## Acceptance criteria

- [x] Move up and Move down change the order without dragging
- [x] Handle label matches the log
- [x] List is the routine being edited, not a fixed sample
- [x] Pure test for the move-up/down order logic
- [x] Typecheck, lint and Jest pass
