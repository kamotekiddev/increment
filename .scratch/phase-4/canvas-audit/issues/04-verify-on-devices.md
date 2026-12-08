# 04: Verify the whole audit on Android and iOS

**What to build:** Every change from the audit is seen working on the Android emulator and the iOS simulator: tab title spacing on all five tabs, the Finish, Discard and Resume sheets, the Android switch, the Welcome hero, and whatever tickets 01 to 03 changed. Differences that remain on purpose (native iOS switch, contrast rule, grey dots) are written to the decisions log.

**Blocked by:** 01, 02, 03

**Status:** ready-for-agent

- [ ] Screenshots of each changed screen on both platforms are compared with its frame.
- [ ] `docs/decisions.md` lists every difference kept on purpose.
- [ ] `npx tsc --noEmit`, `npx expo lint` and `npx jest` pass.
