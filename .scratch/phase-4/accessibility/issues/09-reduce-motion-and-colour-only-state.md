# 09: Reduce motion and colour-only state

**What to build:** Every animation on the path (the Today deck, the Rest timer ring, the Offer, the Summary, onboarding transitions) respects the phone's reduce motion setting, as the deck already does. Anywhere state is shown only by colour on the path (done sets, selected choices, Hold, Stay and Go up) a second cue (icon, text or shape) is added. Gaps in the ticket 01 list for these are fixed here.

**Blocked by:** 01

**Status:** resolved

- [x] With reduce motion on, no animation on the path moves (in code: deck spring-back snaps, Rest ring settle and drain dropped; on-device check is ticket 11)
- [x] Each colour-only state has a second cue
- [x] Lint and typecheck pass

## Comments

- Reduce motion: new `src/a11y/useReduceMotion.ts` (live, via `AccessibilityInfo`; Reanimated's `useReducedMotion` is read once at start-up so it was not used). Deck spring-back now snaps to 0 under reduce motion (fly-off was already 0 ms). Rest ring: no settle, no drain; it steps to the true fill each time the m:ss changes. Tilt and reveal follow the finger, left as is. Offer, Summary and onboarding have no animations of their own.
- Android stack transitions: could not be verified without a device, so `src/app/_layout.tsx` sets `animation: "none"` on Android only while reduce motion is on (iOS follows the system setting). Harmless if Android already honours it. Ticket 11 phone check: with Remove animations on, confirm screens switch without a slide.
- Second cues (pure rules in `src/a11y/stateCues.ts`, tested): set done check is a solid accent circle with a white tick (not done keeps the ring and faint tick); current set number is bold and underlined besides the border; selected day label underlined (Schedule and routine screen share `DayPicker`); week strip done day shows a 12 pt tick in the dot slot (white on today's filled cell). No layout size changed.
- Needs owner decision: none for fit. The underlined day label and set number are the zero-layout choice; a tick icon on the day pill or a filled number badge on the current set would need room that does not exist at large text.
