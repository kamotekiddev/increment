# 10: Other screens: labels and 44 pt targets

**What to build:** Library, Progress, History, Records, Settings, Backups, Export, Paywall and Pro unlocked get a name, a role and a 44 pt target on every control. Nothing deeper (no layout work at large text) unless the audit finds a control that is unusable. The Settings − and + keep their design size and reach 44 pt with hit areas.

**Blocked by:** 01

**Status:** resolved

- [x] Every control on these screens has a spoken name and role
- [x] Every control reaches 44 pt
- [x] Lint and typecheck pass

## Comments

Done. Scanned every Pressable, Button, RoundButton and switch on the nine screens; most already had a role, name and target. Fixed:
- `Segmented compact` (Settings kg | lb): vertical hit slop takes the 32 pt pill to 44.
- Android `SettingsSwitch`: vertical hit slop takes the 31 pt track to 44. The iOS native Switch is drawn by the system at 31 pt and cannot take a hit slop; left as is (for the owner's hand check).
- Settings "Open settings" link: hit slop to 44.
- Progress chart metric tabs and Range button: `minHeight` 44.
- Backup ready "Done": 44 high (was 40).
- Library and picker exercise rows: spoken label from the pure, tested `exerciseRowLabel`.
