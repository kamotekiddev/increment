# 07: Reorder exercises

**What to build:** Reorder uses the editing header with ✕ (asks to discard if the order changed) and a 'Done' header pill, a helper line, position numbers, a 6-dot handle in a 44dp target, the dragged row's number in accent, and TalkBack 'Move {exercise}, position {n} of {total}' with Move up and Move down actions. It lists the routine's real exercises.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 03, 04

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Move up and Move down change the order without dragging
- [ ] Handle label matches the log
- [ ] List is the routine being edited, not a fixed sample
- [ ] Pure test for the move-up/down order logic
- [ ] Typecheck, lint and Jest pass
