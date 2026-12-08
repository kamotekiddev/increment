# 14: Choose exercise sheet

**What to build:** The search button opens a 720dp bottom sheet with a Search field, 'Trained recently' rows ('{last top set} · {date}', check on current) and 'Not trained yet' rows from the whole Library. Focus expands the sheet; the lists collapse into one flat result list, trained first, with a live '{n} results · trained first' status and highlighted matches (case-insensitive, anywhere in the name). No match shows the card with 'Create “{Query}”' and a Pro tag for free lifters. Picking a row closes the sheet and selects it.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 13

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Search order, highlight ranges and result count are tested pure functions
- [ ] Clearing returns to the two sections
- [ ] Tapping a row dismisses keyboard and sheet
- [ ] Typecheck, lint and Jest pass
