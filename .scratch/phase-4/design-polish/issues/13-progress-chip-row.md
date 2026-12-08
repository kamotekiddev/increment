# 13: Progress screen and chip row

**What to build:** Progress header is just 'Progress'. A 'Workout history' navigation row ends the screen ('Last workout {date}' or 'No workouts yet', opening history or the empty screen). 'See all' uses the Pro tag for free lifters. The change line uses the drawn up-right arrow. Under the title sits the chip row: a round search button ('Find an exercise') then up to 5 chips, most recently trained first, always including the selected exercise scrolled into view; with no workouts the chips come from the lifter's routines. Tapping a chip switches the whole screen in place.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** 03, 11

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Chip list rule (cap 5, selected included, routine fallback) is a tested pure function
- [ ] Navigation row component built to the log
- [ ] Free and Pro 'See all' behave per the log
- [ ] Typecheck, lint and Jest pass
