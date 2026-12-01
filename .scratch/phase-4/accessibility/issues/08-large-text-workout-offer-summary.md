# 08: Large text fits: live workout, Offer and Summary

**What to build:** At the largest text size the live workout stays usable: each set row's weight, reps and done check are all reachable, the Rest panel and the Finish and Discard sheets fit, and the Offer and Summary show everything without clipping. Text keeps scaling; fixed heights become minimum heights where text can wrap; the set check keeps its size with no text inside. A set row that cannot fit without a redesign is reported to the owner. Gaps in the ticket 01 list for layout on these screens are fixed here.

**Blocked by:** 01

**Status:** resolved

- [ ] Largest text size: a set can be logged end to end (type weight, type reps, tick the check). Not ticked: the field heights now grow (`minHeight`), but the owner phone check (ticket 11) confirms it end to end.
- [x] Offer and Summary show all text; Finish and Discard sheets scroll when tall. The Rest panel ring is an owner item (below).
- [x] The normal text size looks unchanged (Offer scroll content fills the screen as before; Summary stats stay in a row below font scale 1.3)
- [x] Lint and typecheck pass (and jest)

## Comments

Done: Offer is a scroll view (content grows to fill, buttons reachable at any size); Finish pill, weight and reps field wrappers use `minHeight`; Summary header stats stack at font scale >= 1.3 (`largeTextScale`, `isLargeText` in `src/theme/largeText.ts`, tested); `BottomSheet` content scrolls past 90% of screen height (`sheetMaxHeightFraction`). Confirm the sheet scroll on the phone (native sheet sizing).

Needs owner decision:
- Live workout set row at the largest text size: five columns (Set 30, Last, weight 72, reps 52, check 44) cannot fit about 335 pt; fixed widths clip numbers. Choose two lines per set, or hide Last at large text.
- Rest panel ring: the fixed 96 pt ring cannot hold m:ss at large text. Move the m:ss out of the ring or let the ring grow.
