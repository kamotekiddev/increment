# Design system

The full system lives at https://claude.ai/artifact/2eEe2GhySr9xx6LqTbmGhs. This is the summary the app's theme file is built from.

## Principles
- **Neutral base, green accent.** White cards on a warm off-white. Near-black is used for text only, never for big blocks.
- **One loud block per screen.** At most one accent-filled area, usually the main action.
- **Progress uses the accent tint.** Records, targets and increases appear as accent-tint pills.
- Minimal and modern: 12 pt-corner buttons, a full-width tab bar, and bottom sheets over a dimmed backdrop.

## Color (light theme)
| Token | Hex | Use |
|---|---|---|
| bg | `#F4F4F2` | App background |
| card | `#FFFFFF` | Cards, sheets |
| sunk | `#EFEFEC` | Inputs, inset areas |
| line | `#E6E6E3` | Dividers, borders |
| ink | `#111113` | Primary text |
| ink-soft | `#3A3A3F` | Secondary text |
| ink-muted | `#6B6B70` | Labels, hints |
| icon-faint | `#85858B` | Inactive icons |
| accent | `#157A3B` | Actions, active tab, progress |
| accent-tint | `#E8F5EC` | Progress pills, highlights (alias: `pr`) |
| accent-tint-line | `#D3EBDB` | A divider on the accent tint (the in-progress workout bar) |
| accent-layer-1 | `#73AF89` | Second bar of the Exercise detail hero (the Today deck no longer uses it) |
| accent-layer-2 | `#B9D7C4` | Third bar of the Exercise detail hero |
| danger | `#C62828` | Destructive actions |
| danger-tint | `#FDECEC` | Icon circle on the delete and remove sheets |
| line-strong | `#C9C9CC` | Dashed outline of an empty state (the canvas "Control") |
| hairline | `#EDEDEA` | Dividers between rows inside a card (`line` is the outline of a chip or the tab bar) |
| fill | `#F4F4F2` | Grey buttons, the Pro tag, the − / + of a stepper inside a card |
| track | `#D9D9D6` | A switch that is off, sheet grabbers, deck dots, progress bars |
| selected-segment | `#FFFFFF` | A selected option that is not an accent pill |
| danger-fill | `#C62828` | A filled destructive button (`danger` is destructive text and icons) |
| on-danger | `#FFFFFF` | The label on `danger-fill` |

The accent moved from purple `#5B3DF5` to green `#157A3B` on 2026-12-04 (owner redesign, the canvas frames). The canvas also offers `#166534`, `#047857` and `#0F766E` as accent options. The tint line and the two deck layers are derived from the green (the old layers were 40% and 70% of the way to white); the canvas does not define them, so confirm them with the owner. The dark palette is the canvas `DarkColours` frame (see Dark theme below).

## Opacity
| Token | Value | Use |
|---|---|---|
| `opacity.pressed` | 0.85 | A filled control while pressed |
| `opacity.disabled` | 0.4 | Any disabled or unavailable control or row (one value everywhere) |

## Radius
`radius` in `src/theme` holds the corner radii. `radius.card` (26) is a list card; `radius.hero` (30) is the larger card of an empty state or a hero (Progress).

## Type
- **Sora** for everything. Large numbers (weights, reps) use heavy weights with tight tracking.
- **Tabular digits are opt-in.** `Text` takes a `numeric` prop (the `numeral` variant implies it) that turns on `tabular-nums` so changing numbers do not jiggle; use it on readouts only: set rows and their inputs, the clock and Rest timer, steppers, record values and dates, date tiles, week-strip numbers, counts and tags with numbers. Body copy and titles stay proportional.

Line heights that a component sets itself come from `lineHeight` in `src/theme` (`lineHeight.title` = 24, for the title-size header glyph; `lineHeight.body` = 21 for a paragraph at body size; `lineHeight.small` = 19 for a note at small size; `lineHeight.screenHeader` = 30 for the large title of an in-page screen header; `lineHeight.action` = 22 for an empty state's heading; `lineHeight.label` = 20 for a row's main line at label size; `lineHeight.subtitle` = 18 for a muted subtitle or month title at small size; `lineHeight.detail` = 17 for a detail line at caption size; `lineHeight.caption` = 16 for a chip's text; `lineHeight.sheetTitle` = 26 for a bottom sheet's title). Tracking a component sets itself comes from `letterSpacing` (`letterSpacing.value` = -0.3, for a weight shown as a value). A bottom sheet's title (the Exercise setup sheet, the Overload rule panel) is the `title` text variant with `textStyle.sheetTitle` (line height 26, tracking -0.4).

## Components
- **Button**: 12 pt corners (`radius.button`); the primary uses the accent fill, the secondary is white, `danger` is the red destructive action and `dashed` is the outlined "add" action. `large` stretches it to full width at 50 pt, 48 pt for a secondary, which also has a 1 pt border (the main action of a screen).
- **Round button**: 48 pt white circle with an icon, used on the sheets (the Exercise setup and Overload rule panels' close). Screens reached with Back use the sub-screen header instead.
- **Set row**: set number, previous set, weight, reps and a done check. The overload target appears in `ink-muted` so it's visible at a glance.
- **Overload badge**: describes a routine exercise's overload rule.
- **Deck dots** (Today): one dot per Routine under the carousel, a 16 dp accent pill for the current one and 6 dp grey dots for the rest (`deck.dot*`); none with fewer than two Routines. The Rest day card is white with a segmented week bar (`train.weekBar`), accent for each workout done.
- **Live workout progress**: one 4 dp segment per exercise (`train.segment`): accent when every set of that exercise is done, ink for the one on screen, grey for the rest.
- **Routine hero card** (Today): a 12 pt accent card with the Routine name in large type, "N exercises · 1 of 2" and a white Start pill. With two or more Routines the cards sit side by side in a carousel: the next card peeks in from the right and a swipe snaps to it. Done and In progress cards are white. Train screens use `radius.panel` (12) and `train.*` sizes; the older `radius.card` is for screens not yet redrawn.
- **Tab bar**: a full-width white bar with a 1 pt top line, each tab an icon over its label (22 pt icon, 11 pt label); the active tab is accent, the others muted. Tabs: Today, Library, Routines, Progress, Settings. The in-progress bar sits just above it.
- **Bottom sheet**: `bg` colour (not white), with rounded top corners, over a dimmed backdrop. Used for pop-ups, confirmations and pickers. Its React Native content sits in an `RNHostView` (never a `Host`) inside the native sheet.
- **Sub-screen header** (`SubScreenHeader`): the header of every screen reached with a back button (Routine view, Edit and New routine, Reorder, New and Edit exercise, Your data, Backup ready, Restore, Automatic backups, Past workout, History, All records). A 44 pt back arrow, or a close (✕) for an editing screen, and a one-line 24 pt title on one row, shortened with an ellipsis; an optional muted line under it and a right slot for a header pill button or a ⋯ menu. With no `onBack` there is no arrow (Backup ready). Tab screens, Exercise detail, Onboarding steps and Welcome back keep their own headers.
- **Header pill button** (`HeaderPillButton`): text only, a white fill with an accent label, 34 pt visible inside a 44 pt touch area, a 2 pt ink outline while focused; an optional grey Pro tag after the label (6 pt from the right edge, hidden for a Pro lifter, which adds ", a Pro feature" to the spoken label) and an optional `accessibilityLabel` for when the visible word is short (the live workout's "Finish" reads "Finish workout"). Used for Edit, Done, Create exercise and Finish.
- **Bottom bar** (`BottomBar`): the action area pinned under a screen's content: a white surface with a hairline on top, 12 pt above, 16 pt at the sides and at least 30 pt (or the safe-area inset) below, main button first, so content never sits behind it. Export, Restore, Backup ready, Create routine, Save, Start workout and Save exercise use it. The **danger variant** takes a `warning`: a red alert icon with the line, directly above a red button (Restore this backup).
- **Tags** (`Tag`, `ProTag`): small tags, 11 pt bold. Pro and info tags are 20 pt tall with a 6 pt radius (the Pro fill is `bg` on a white surface, `line` on the screen); New and record tags are 18 pt tall with a 5 pt radius. `Tag` kinds are `info` (grey: Custom), `new` and `record` (accent tint: New, 3 records). `ProTag` is the grey Pro tag; it is hidden for a Pro lifter, and its host adds ", a Pro feature" to its accessibility label (`proActionLabel`) while the tag itself is hidden from screen readers. The Pro decision stays in the one Pro-limits place.
- **Chip row** (`ChipRow`): 38 dp pills in a sideways scroll with a 44 dp touch area; the selected chip is accent-filled, announced as selected and scrolled into view. Options are plain strings or `{ key, label }` (the key identifies the chip, so equal labels such as two exercises with one name stay separate). With `onClear` an "All" chip comes first; a `leading` node (Progress's round search button) scrolls with the row. Used by Library, All records and Progress.
- **Add row** (`AddRow`): the last row inside a list card, an accent plus and the label ("Add exercise", "Add step"), 48 pt tall.
- **Navigation row** (`NavigationRow`): a white `radius.panel` row at least `progressPage.recordRow` (56 pt) tall with a semibold label, an optional muted line under it and a forward chevron (Progress's "Workout history").
- **Discard changes sheet** (`DiscardChangesSheet`, with `useDiscardGuard` and `isDirty`): the one "Discard changes?" bottom sheet ("Your changes won't be saved.", **Keep editing**, red **Discard**). The close X and Android back open it on Edit and New routine, Reorder, and New and Edit exercise only when the form differs from its starting state; `useDiscardGuard` also returns `gestureEnabled` (false while dirty) so the iOS edge swipe cannot skip it, and takes `blocked` / `onBlockedBack` so Android back dismisses another open sheet first.
- **Routine screens**: the sub-screen header, white cards on `bg`, and the main action in the bottom bar. Sizes come from `size` in `src/theme`.
- **Settings rows and the Default rest − / +**: sizes come from `size` too (`size.settingsRow`, `size.stepper`, `size.stepperValue`); the 40 pt drawn − / + reach 44 pt with hitSlop.
- **History rows**: a History row is at least `progressPage.historyRow` (64 pt) tall, with a plain 36 pt date column (weekday over day number, no tile fill) and, when the workout set records, a record tag ("3 records"). A **record row** (Progress and All records) is at least 56 pt tall.
- **Radio cards** (the Overload rule panel's rule types): a `size.radio` (22 pt) circle at the end of the card, accent-filled with a `size.radioDot` (8 pt) white dot when selected.
- **Paywall and Pro unlocked**: both are modal screens on the grey page. The Paywall's "Pro adds" is a white `radius.panel` list with an accent check before each feature, and Pro unlocked has the same list; neither has a hero. Their main button is a large Button (50 pt) pinned at the bottom (Pro unlocked over a fade); while a payment is pending it turns accent tint with accent text and a clock. List and figure sizes come from `progressPage` in `src/theme`.
- **Increment Pro row** (top of Settings): a plain row with no icon tile, "Increment Pro". Free shows the line "Unlimited routines, charts and backups" under the name and ends in an accent "Unlock" and a faint chevron, and opens the Paywall; Pro ends in a muted "Unlocked" and an accent check, and can't be tapped.
- **Welcome and Quick start** (the onboarding screens): both use a `onboardingGutter` (16 pt) side margin and a pinned footer of buttons (`OnboardingFooter`) under it, with the big heading in one shared style (`OnboardingTitle`). Welcome's hero illustration (a `welcomeHero.corner` (16 pt) box holding an accent disc, a faint ring and two floating cards) takes its sizes, paddings, tracking and card shadow (`shadowOpacity`, `shadowRadius`, `shadowOffsetY`, `shadowElevation`) from `welcomeHero` in `src/theme`. Quick start and Your plan take their heading (`quickStart.heading*`), row heights (`defaultRow`, `unitRow`, `planRow`), day label width and gaps, and footer space from `quickStart` and `yourPlan`.
- Touch targets are at least 44 pt.

## Accessibility

Feature 5 (spec `.scratch/phase-4/accessibility/spec.md`) applies these rules to the first-logged-set path; every other screen has labels and 44 pt targets only.
- **Contrast.** Text is at least 4.5:1 on the background it sits on, icons and large text at least 3:1. `src/theme/contrast.test.ts` lists every text colour with each background it is used on and fails if a token drops below its floor. Disabled text (drawn at `opacity.disabled`) is exempt and not listed.
- **Targets.** At least `minTouch` (44 pt). A control drawn smaller reaches it with a hit area (`hitSlop`), not by growing the design.
- **Large text.** Text keeps scaling with the phone's setting; nothing is capped. Buttons, rows, fields and tabs use `minHeight`, never a fixed height, and names wrap instead of cutting to one line. A pinned footer's space is the larger of the designed value and its measured height. Layout that must change at large sizes reads `isLargeText` (font scale 1.3 and up, `src/theme/largeText.ts`), and `BottomSheet` content scrolls past `sheetMaxHeightFraction` (90%) of the screen height.
- **Spoken labels** that include data come from pure, tested builders (set row, Rest timer, Offer, routine and plan rows, days, exercise rows); a screen only passes data to them. Each choice announces its role and selected state, and each screen title is a header.
- **Reduce motion** is read live by `useReduceMotion` (`src/a11y/useReduceMotion.ts`). With it on, the Today carousel scrolls without animation on the screen-reader action, the Rest ring steps instead of animating, and Android screen transitions are switched off.
- **No state by colour alone.** A second cue is always drawn (rules in `src/a11y/stateCues.ts`): a done set is a solid accent circle with a white tick, the current set number is bold and underlined, a selected day label is underlined, and today's week-strip cell has a tick once its workout is done (a past day with a finished workout has an accent dot).

## Logo and app icon

The mark is **Steps**: three bars rising in equal steps, the shape of progressive overload (owner pick, 2026-11-27; redrawn 2026-12-04 as logo option C). Sources are in `assets/brand/`: `increment-symbol.svg` (accent), `increment-symbol-white.svg`, `increment-symbol-dark.svg` (the dark splash mark, `#4FB377`), and `increment-app-icon.svg` (white bars on an accent tile).

- Bars sit on a 100 grid: 16 wide, 4 apart, small corners (radius 3), sharing a baseline, 24, 40 and 56 tall. The first two bars are the mark colour at 45% opacity and the tallest is solid, so the next step up leads and the mark doesn't read as a signal-strength icon.
- The app icon is white bars on the accent `#157A3B` (owner approved, 2026-12-04), bars about 55% of the tile. The Android adaptive background is the same green, also set as `adaptiveIcon.backgroundColor` in `app.json`; the iOS layer's fill in `assets/expo.icon/icon.json` is the same green. The Android adaptive foreground keeps them inside the 66 dp safe circle, and the monochrome layer drives Android 13+ themed icons.
- The splash is the plain Steps mark, no wordmark, 76 pt wide, centred (owner approved, 2026-12-01). Light: `#E8F5EC` (accent-tint) background with the accent `#157A3B` mark. Dark: `#10291A` background with a `#4FB377` mark (the `SplashDark` frame). **The splash deliberately no longer matches the icon** (white bars on accent): it is the accent mark on a tint, not white on accent. Android 12+ draws the same colours in its system splash.
- Splash files: `assets/images/splash-icon.png` (light, from `increment-symbol.svg`) and `splash-icon-dark.png` (dark, from `increment-symbol-dark.svg`, the bars in `#4FB377`), set in the `expo-splash-screen` entry of `app.json` with a `dark` variant. A Jest test (`src/splash/splash.test.ts`) checks the entry, both backgrounds and the image files.
- The splash stays up until the root layout (`src/app/_layout.tsx`) hides it, once fonts and the database are ready. It then shows Welcome on a fresh install and Today after onboarding.
- **Dark theme.** The canvas `DarkColours` frame is the source of truth (owner decision, 2026-12-09); `darkColors` in `src/theme/tokens.ts` carries its values, with the same keys as `lightColors` and the roles above in both. Four entries are derived, not drawn on the canvas, and are listed for the owner in `.scratch/phase-4/dark-mode/notes.md` (`accent-layer-1`, `accent-tint-line`, `danger-tint`, `warn`). Every text and icon pair is checked in both palettes by `src/theme/contrast.test.ts`. Light stays the only palette for the exported PDF report (`src/export/reportBuild.ts`).
- **Appearance.** `useColors()` draws the theme the lifter chose in Settings, Appearance (System, Light or Dark; System follows the phone, `userInterfaceStyle` is `automatic`). The choice is saved on this phone only (the `appearance` key in the `settings` table), is not in the backup, and survives Delete all data. It is applied to React Native's `Appearance`, so the status bar, keyboard and system alerts follow it too. **The splash is the exception:** the phone draws it before the app runs, so it follows the phone's theme, and a lifter whose pick differs from the phone sees the other theme's splash for about a second.
- Generated files Expo reads: `assets/images/icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`, `splash-icon.png`, `splash-icon-dark.png`, `favicon.png`, and the iOS layer `assets/expo.icon/Assets/increment-steps.svg`. Re-export them from the brand SVGs when the mark changes.
- Don't recolor the bars individually (the 45% fade is the only difference between them), add a fourth bar, or put the mark on a color other than white, `bg`, `accent-tint` or accent (the dark splash uses the dark counterparts, see above).
