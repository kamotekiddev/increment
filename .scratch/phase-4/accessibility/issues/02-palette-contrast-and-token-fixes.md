# 02: Palette contrast test and token fixes

**What to build:** A pure contrast ratio function and a list of the allowed text-on-background pairs in the light palette, with a test (seam A) that every text pair is at least 4.5:1. Icon and large-text pairs are listed separately with a 3:1 floor. Known from a first calculation: muted text on the accent tint is 4.51 (passes by a hair) and white text on the lighter accent deck layers is about 2.8. If any text sits on a failing background, fix the token (never one component); if none does, record that the layer is decorative. A later token change that drops a pair below its floor fails the test.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The test lists every text colour with every background it is used on and passes at 4.5:1
- [ ] Icon and large-text pairs are checked at 3:1 in a separate list
- [ ] Any failing pair that carries text is fixed in the tokens, and the owner is told which colour changed
- [ ] Lowering a token below its floor makes the test fail (checked once by hand)
- [ ] Lint and typecheck pass

## Comments
