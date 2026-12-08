# 02: Extra sets in judging, history and next target

**What to build:** a set added past the plan (ticket 01) is handled everywhere results are derived. It is never judged "below target" just for being extra, and it can never lower or hold back the next workout's Target. Past workout and Workout history show it among the set chips; Records, Progress and the chart include it by their usual rules (done Working sets only).

**Blocked by:** 01: Add set in the live workout

**Status:** ready-for-agent

- [ ] A done extra set that matches or beats the target is "hit target"; an undone extra set is ignored, not counted as a miss.
- [ ] The engine's next Target is the same whether or not an undone extra set exists, and an extra done set that hits the target counts like any other.
- [ ] Past workout lists one chip per done Working set, including extras, with the usual per-chip content description.
- [ ] Records, Progress and Workout history totals include done extra sets, never undone ones.
- [ ] Pure-logic tests cover judging and the next Target with extra sets.
- [ ] Typecheck, lint and tests pass.
