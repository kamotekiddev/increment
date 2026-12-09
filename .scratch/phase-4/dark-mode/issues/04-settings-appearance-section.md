# 04: Appearance section in Settings

**What to build:** A lifter opens Settings, finds **Appearance** under Units, taps System, Light or Dark, and sees the whole app re-colour at once. The choice is remembered after the app closes. The note under the card explains the selected option.

**Blocked by:** 01 (canvas approved), 03 (the setting)

**Status:** resolved

- [x] A wide `System | Light | Dark` control in a new section under Units, matching the canvas frames.
- [x] The selected option is the accent pill on the grey track.
- [x] The note under the card changes with the choice, using the three texts from ticket 01.
- [x] A tap applies instantly with no confirmation, and the choice is saved.
- [x] The control is a radio group with a spoken label, and each option is at least the minimum touch size, including at large text sizes.
- [x] The section heading style matches the other Settings sections.

## Comments
- Built as `AppearanceCard` under Units, using the existing `Segmented` control in its rounded-rectangle (`square`) form, as drawn. Checked live on the iPhone 16 Pro and the Android emulator, both on a dark phone: forcing Light turned the whole app light, Dark kept it dark, and System went back to the phone. On Android the Settings screen stayed in place when the theme changed (no restart, no splash).
