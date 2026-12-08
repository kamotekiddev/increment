# 02: Bottom action bar restyle and danger variant

**What to build:** The pinned action area is a white bar with a hairline on top and the log's padding; content scrolls above it and never under a floating button. A destructive variant has a red (#C62828) main button with its warning and red warning icon directly above it. Adopted on Restore a backup (warning moves into the bar, button turns red), Backup ready (white bar with Save or share file and Done, grey step numbers) and Export.

Spec: `.scratch/phase-4/design-polish/spec.md`. Design log sizes and copy are the visual source of truth.

**Blocked by:** None (can start immediately)

**Status:** resolved

## Acceptance criteria

- [x] `BottomBar` is white with hairline and 12/16/30dp padding
- [x] Danger variant exists and uses a danger colour token
- [x] Restore shows the warning in the bar with a red icon above a red 'Restore this backup'
- [x] Backup ready step numbers 1 to 3 are grey
- [x] Typecheck, lint and Jest pass
