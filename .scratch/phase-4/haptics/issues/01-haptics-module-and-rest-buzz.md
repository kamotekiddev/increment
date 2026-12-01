# 01: Haptics module and rest buzz

**What to build:** The one place that maps a named moment to a haptic strength (light tap, success, selection tick, warning), with the phone's haptics library behind a small adapter so tests use a fake that records requests. Calls are fire and forget: a missing motor, a simulator or a failing call is swallowed and never delays the caller. The existing rest-zero buzz on the live workout moves behind the module and behaves exactly as before (no buzz when the rest ended while the app was away or after Skip). Check the SDK 58 haptics docs before writing code. No other moment is wired here.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Every row of the spec's moment table maps to its strength, tested through the fake adapter
- [ ] A throwing or missing adapter is swallowed and the caller still returns; the module never hands a caller a promise to await
- [ ] Rest reaching zero still gives a success buzz through the module, with the same "buzz or not" rule as now
- [ ] No screen calls the haptics library directly any more
- [ ] Lint and typecheck pass

## Comments
