# 01: Sub-screen header (back variant)

**What to build:** Screens reached with a back button show the back arrow (44dp target) and a one-line 24sp title on one row, with an optional right action slot (header pill or ⋯ menu). It replaces the back-row-plus-large-title pattern on Workout history, empty history, Past workout, All records, Your data, Automatic backups, Export progress, Add exercises. Tab screens and Exercise detail, Onboarding and Welcome back keep their headers.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

## Acceptance criteria

- [ ] One shared header component replaces `BackTitleHeader` and the sub-screen uses of `ScreenHeader`
- [ ] Long titles ellipsize on one line
- [ ] Listed screens adopt it and gain about 50dp of content
- [ ] Visible focus outline and tabular digits on the component
- [ ] Typecheck, lint and Jest pass
