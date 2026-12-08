# 03: Header pill, tags and Pro suffix, with Library Create

**What to build:** One shared header pill button (text only, 34dp in a 44dp target, optional trailing Pro tag) and one tag family (Pro, Info, New, record). The Pro tag is hidden for Pro lifters and adds ', a Pro feature' to the host's accessibility label. Tabular digits are set on the shared number text. Library's Create becomes the pill: free lifters see the Pro tag and go to the Unlock Pro create screen; Pro lifters see no tag and go to the real create form.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

## Acceptance criteria

- [ ] Header pill and tags built once with the log's sizes and fills
- [ ] Pro tag follows Pro state from the single Pro-limits place
- [ ] Library Create: label 'Create exercise, a Pro feature' for free, 'Create exercise' for Pro
- [ ] Routing differs for free and Pro
- [ ] Tag text and labels covered by pure tests
- [ ] Typecheck, lint and Jest pass
