# 09: Library search clear and sideways chips

**What to build:** Library search shows a 40dp clear (✕) button whenever it has text. The muscle filter becomes the shared chip row: 38dp pills, sideways scroll, no scrollbar, 16dp end padding, selected exposed to TalkBack. The chip row component is built here for reuse.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 03

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Clear button empties the query and restores the list
- [ ] Chips scroll sideways and none are cut off
- [ ] Selected state is announced
- [ ] Typecheck, lint and Jest pass
