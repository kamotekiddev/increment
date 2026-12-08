# 04: Editing header, Discard-changes sheet, isDirty and add row

**What to build:** Editing screens show a close (✕) instead of the back arrow. Tapping ✕ or the Android back gesture closes at once when nothing changed, and otherwise shows one shared 'Discard changes?' sheet (Keep editing / Discard). The shared add row (last row in the list card) is built. Adopted on Edit routine (close, title, ⋯ Delete routine, 'Add exercise' row, Save in the bottom bar) and New routine ('Create routine' disabled until named and has an exercise, in the bottom bar).

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 01, 02

**Status:** resolved

## Acceptance criteria

- [x] `isDirty` pure helper with tests for Edit routine and New routine
- [x] Shared Discard sheet used by ✕ and back gesture
- [x] No sheet when nothing changed
- [x] Add row replaces the loose 'Add exercise' link
- [x] Save and Create routine live in the bottom bar
- [x] Typecheck, lint and Jest pass
