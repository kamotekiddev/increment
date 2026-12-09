# Dark mode: palette mapping notes (for the owner and ticket 05)

Source: canvas `DarkColours`, matched to code keys by the light hex value, not by the row name.

| Code key | Canvas row | Dark |
|---|---|---|
| bg / card | Screen background / Surface | `#121312` / `#1C1D1C` |
| line / lineStrong | Line / **Control** (light `#C9C9CC`) | `#2E2F2D` / `#6A6B66` |
| iconFaint, ink, inkSoft, inkMuted | Icon, Ink, Ink soft, Muted | `#7E7E79`, `#F2F2EF`, `#CFCFCB`, `#A1A19C` |
| accent, accentTint, onAccent | Accent, Accent tint, On accent | `#4FB377`, `#183322`, `#0B2414` |
| searchHighlight, accentLayer2 | Accent peek | `#1F4229` |
| danger | Danger text | `#FF7B72` |
| new: dangerFill, onDanger | Danger fill, white label | `#C83A31`, `#FFFFFF` |
| new: fill, hairline, track, selectedSegment | Fill, Hairline, Track, Selected segment | `#2A2B29`, `#2A2B29`, `#4A4B47`, `#363734` |
| scrim | (sheet backdrop in `RoutineDeleteDark`) | black at 62% |

## For the owner to decide

1. **Derived, not drawn on the canvas:** `accentLayer1` `#2F6B47` (deck layer 2), `accentTintLine` `#264A33`, `dangerTint` `#3A1719`, `warn` `#E8905A`. Say if you want other values.
2. **Table and frames disagree:** `DarkColours` gives "Track (sunken)" as `#121312`, but `SettingsDark` draws the Weights track as `#2A2B29` (Fill). Code follows the frames (`sunk` = `#2A2B29`).
3. **Light values unchanged.** The canvas "Light (current)" column differs from code for Track (sunken) (`#EAEAE6` vs `sunk` `#EFEFEC`) and Accent peek (`#B9DFC5` vs `accentLayer2` `#B9D7C4`). Light was not touched.
