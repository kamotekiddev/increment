# 08: New exercise and Edit exercise forms

**What to build:** Both forms use the editing header on one row (Edit has ⋯ Delete). New exercise shows the Pro tag for free lifters and nothing for Pro. Edit shows a grey 'Custom' info tag. The demo row has #6B6B70 help text and a plain 'Add' button ('Add demo' label). Step numbers are grey and 'Add step' is the shared add row. 'Save exercise' / 'Save changes' sit in the bottom bar with no fade gradient. Free versions show 'Custom exercises are part of Pro.' above Unlock Pro.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 02, 03, 04

**Status:** ready-for-agent

## Acceptance criteria

- [ ] `isDirty` covers both forms
- [ ] Tags and the free paywall line follow Pro state
- [ ] Bottom bar replaces the floating button
- [ ] Typecheck, lint and Jest pass
