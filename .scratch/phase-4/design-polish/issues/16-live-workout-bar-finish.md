# 16: Live workout bottom bar, segments and Finish

**What to build:** Live workout gets a bottom bar: 60×60 Previous (disabled on the first exercise) and a Next that shows 'Next · {n} of {total}', the next exercise name, its target and a chevron, grey while the current exercise has unchecked sets and accent once all are checked. Progress is one 4dp segment per exercise. The header reads 'Exercise 1 of 5' and '2 of 3 sets'. A 'Finish' header pill shows before the last exercise; on the last the Next becomes 'Finish workout' with a check and '{n} sets not done' or 'Every set logged'. Sets left opens 'Finish this workout?', all logged opens the summary. A same-weight target shows 'Today {weight}' in black without an arrow. The rest timer screen uses the same Finish pill. No swipe between exercises.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 02, 03

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Next and Finish state and routing are tested pure functions
- [ ] Accessibility labels match the log
- [ ] Typecheck, lint and Jest pass
