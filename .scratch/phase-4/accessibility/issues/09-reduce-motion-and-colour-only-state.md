# 09: Reduce motion and colour-only state

**What to build:** Every animation on the path (the Today deck, the Rest timer ring, the Offer, the Summary, onboarding transitions) respects the phone's reduce motion setting, as the deck already does. Anywhere state is shown only by colour on the path (done sets, selected choices, Hold, Stay and Go up) a second cue (icon, text or shape) is added. Gaps in the ticket 01 list for these are fixed here.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] With reduce motion on, no animation on the path moves
- [ ] Each colour-only state has a second cue
- [ ] Lint and typecheck pass

## Comments
