/** Design tokens from docs/design-system.md. Components read these; no hard-coded colors or sizes. */

export const lightColors = {
  bg: "#F4F4F2",
  /** `bg` at zero alpha: the top of a fade into `bg` (a plain "transparent" greys the blend on iOS). */
  bgClear: "#F4F4F200",
  card: "#FFFFFF",
  sunk: "#EFEFEC",
  line: "#E6E6E3",
  ink: "#111113",
  inkSoft: "#3A3A3F",
  inkMuted: "#6B6B70",
  iconFaint: "#85858B",
  /** Dashed outlines of empty states. */
  lineStrong: "#C9C9CC",
  accent: "#157A3B",
  /** Progress pills and highlights (alias: pr). */
  accentTint: "#E8F5EC",
  /** A divider drawn on the accent tint (the Pro column of the Paywall table). */
  accentTintLine: "#D3EBDB",
  /** The matched text in a search result (Choose exercise); the text colour stays as it is. */
  searchHighlight: "#DCEFE2",
  /** The dimmed backdrop behind a custom bottom sheet. */
  scrim: "#00000066",
  /** Second and third card of the Today deck: lighter than the accent, one step each. */
  accentLayer1: "#73AF89",
  accentLayer2: "#B9D7C4",
  onAccent: "#FFFFFF",
  /** A tag drawn on an accent button (the Pro tag on Create “Name”): white at 18%. */
  onAccentTint: "#FFFFFF2E",
  danger: "#C62828",
  /** Soft red behind a destructive icon (delete and remove sheets). */
  dangerTint: "#FDECEC",
  /** Caution mark: the notifications-off note in Settings. */
  warn: "#B4541A",
  /** Row dividers inside a card (the canvas "Hairline"; `line` is the outline of a chip or the tab bar). */
  hairline: "#EDEDEA",
  /** Grey buttons, the Pro tag and the − / + of a stepper inside a card (canvas "Fill"). */
  fill: "#F4F4F2",
  /** The off state of a switch, sheet grabbers, deck dots and chart bars (canvas "Track"). */
  track: "#D9D9D6",
  /** The selected option of a segmented control that is not drawn as an accent pill (canvas "Selected segment"). */
  selectedSegment: "#FFFFFF",
  /** A filled destructive button (Restore, Delete); `danger` is destructive text and icons. */
  dangerFill: "#C62828",
  /** The label and icon on `dangerFill`. */
  onDanger: "#FFFFFF",
} as const;

export type Colors = { [K in keyof typeof lightColors]: string };

/**
 * The dark set, used when the app resolves to dark. Same keys as `lightColors` (the `Colors` type enforces it).
 * Values are the design canvas `DarkColours` frame (owner decision 2026-12-09: the canvas is the source of truth).
 * Where the canvas draws no value, the entry is derived and marked below; see `.scratch/phase-4/dark-mode/notes.md`.
 * `src/theme/contrast.test.ts` checks every pair in both sets.
 */
export const darkColors: Colors = {
  bg: "#121312",
  bgClear: "#12131200",
  card: "#1C1D1C",
  /** The canvas draws the segmented track, steppers and Pro tag as Fill `#2A2B29`, not the "Track (sunken)" row (`#121312`). */
  sunk: "#2A2B29",
  line: "#2E2F2D",
  ink: "#F2F2EF",
  inkSoft: "#CFCFCB",
  inkMuted: "#A1A19C",
  iconFaint: "#7E7E79",
  /** The canvas "Control" row (radio rings, dashed outlines). */
  lineStrong: "#6A6B66",
  accent: "#4FB377",
  accentTint: "#183322",
  /** Derived: the canvas draws no divider on the accent tint. */
  accentTintLine: "#264A33",
  /** The canvas "Accent peek" row (next deck card, search highlight). */
  searchHighlight: "#1F4229",
  /** The canvas sheet backdrop is black at 62%. */
  scrim: "#0000009E",
  /** Derived: the canvas draws only the next deck card (`accentLayer2`). */
  accentLayer1: "#2F6B47",
  accentLayer2: "#1F4229",
  onAccent: "#0B2414",
  onAccentTint: "#FFFFFF2E",
  /** The canvas "Danger text" row. */
  danger: "#FF7B72",
  /** Derived: the canvas draws no tinted delete circle in dark. */
  dangerTint: "#3A1719",
  /** Derived: the canvas draws no caution colour in dark. */
  warn: "#E8905A",
  hairline: "#2A2B29",
  fill: "#2A2B29",
  track: "#4A4B47",
  selectedSegment: "#363734",
  dangerFill: "#C83A31",
  onDanger: "#FFFFFF",
};

export const spacing = {
  xs: 4,
  /** Between xs and sm: a small label inset, a title-to-subtitle gap. */
  snug: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = { button: 12, panel: 12, sm: 10, md: 16, lg: 24, tile: 14, inset: 20, row: 22, card: 26, hero: 30, pill: 999 } as const;

/** Sora weights. Names match what useFonts registers. */
export const fontFamily = {
  regular: "Sora_400Regular",
  medium: "Sora_500Medium",
  semibold: "Sora_600SemiBold",
  bold: "Sora_700Bold",
  extrabold: "Sora_800ExtraBold",
} as const;

export const fontSize = {
  caption: 12,
  small: 13,
  meta: 13.5,
  label: 14,
  body: 15,
  lead: 16,
  action: 17,
  input: 18,
  title: 20,
  titleLg: 22,
  screen: 24,
  heading: 28,
  display: 32,
  numeral: 40,
} as const;

/** The system font scale from which side-by-side stat groups stack (Summary header). Text itself always scales. */
export const largeTextScale = 1.3;

/** The most of the screen height a bottom sheet may take before its content scrolls. */
export const sheetMaxHeightFraction = 0.9;

/** Fixed heights and widths of controls and rows, in points. */
export const size = {
  round: 48,
  control: 56,
  /** The main action of a screen (a `large` Button, the Paywall's unlock button), and a large secondary. */
  buttonLarge: 50,
  buttonLargeSecondary: 48,
  row: 66,
  pickerRow: 62,
  day: 46,
  tile: 40,
  icon: 20,
  check: 16,
  /** The back arrow of a screen header (SubScreenHeader). */
  backIcon: 24,
  /** A text Button (Cancel under a sheet's main button). */
  textButton: 48,
  dot: 6,
  heroTile: 64,
  heroIcon: 32,
  bannerCircle: 44,
  smallTile: 32,
  chip: 38,
  emptyIcon: 60,
  hero: 190,
  stepNumber: 26,
  /** The taller compact kg / lb control of Quick start: option height and width. */
  segmentTall: 38,
  segmentTallWidth: 48,
  /** A pinned onboarding button (a large Button that stretches). */
  buttonOnboarding: 52,
  /** A Settings list row (Default rest, Show previous set). */
  settingsRow: 54,
  /** A row of a Settings or Your data card (the canvas draws 52). */
  settingsCardRow: 52,
  /** The round − / + of a Settings row (Default rest); hitSlop takes its touch target to `minTouch`. */
  stepper: 40,
  /** The least width of a value between − and + (Default rest), so the row does not shift as the value changes. */
  stepperValue: 62,
  /** A radio circle at the end of a picker row (the Overload rule panel's rule types), and its selected dot. */
  radio: 22,
  radioDot: 8,
  /** The iOS-style Settings switch drawn on Android: track, thumb and the gap between thumb and track edge. */
  switchTrackWidth: 48,
  switchTrackHeight: 28,
  switchThumb: 22,
  switchInset: 3,
  /** The lock glyph in a Locked routine's tile. */
  lockGlyph: 14,
} as const;

/** The Reminder time wheel: row height, rows shown and the three text sizes (centre, next, far). */
export const timeWheel = { item: 40, rows: 5, active: 24, near: 20, far: 17 } as const;

/** A segmented track drawn by hand (Export's Time range): option height, inset and gap. */
export const rangeControl = { height: 36, inset: 3, gap: 2 } as const;

/** A Settings row's gap between its label, value and chevron. */
export const noteRow = {
  rowGap: 10,
} as const;

/** The Routines tab's single-column list: a row's least height and side padding, and the in-progress dot. */
export const routineRow = { minHeight: 72, paddingX: 16, dot: 7 } as const;

/** The redrawn routine screens (View, Edit, New, Add exercises, Reorder): side margin, top bar, title and grouped card, in points. */
export const routinePage = {
  side: 16,
  topBar: 44,
  titleSize: 32,
  titleLine: 38,
  /** The grouped white card's corner and a row inside it: least height, and the setup rows' height. */
  cardRadius: 12,
  rowMin: 64,
  /** A day button in "Repeat on": height, corner and the gap between buttons. */
  dayHeight: 44,
  dayRadius: 8,
  dayGap: 4,
  /** A pinned bottom button's distance from the bottom edge. */
  pinnedBottom: 28,
  /** Space a scroll view leaves under a pinned button. */
  pinnedClearance: 112,
  /** A drag handle's row height in Reorder. */
  reorderRow: 68,
  /** The picker: search box height, the round add button, and the Pro tag's text. */
  searchHeight: 46,
  addButton: 34,
  tagText: 11,
  tagLine: 14,
} as const;

/** The Library screens: the 30 pt title of Exercise detail and New/Edit exercise, the stats figures, and the form's chips. */
export const libraryPage = {
  titleSize: 30,
  titleLine: 36,
  statSize: 19,
  statLine: 24,
  chipHeight: 36,
  /** The no-match card's title line. */
  emptyTitleLine: 26,
} as const;

/** The redrawn Progress, All records, Paywall and Pro unlocked screens: the big top-set figure, list rows and the chart card, in points. */
export const progressPage = {
  numeral: 44,
  numeralLine: 48,
  /** The record row's least height (Progress and All records), per the design log. */
  recordRow: 56,
  /** A Pro list row's least height (Paywall and Pro unlocked rows). */
  listRow: 50,
  /** A History row, its date column, and the Past workout set chip (three to a row). */
  historyRow: 64,
  /** The History date tile (weekday over day number). */
  historyTile: 36,
  setChipHeight: 32,
  setChipWidth: "31.5%",
  /** The History empty state: least height and the space kept under its centered text. */
  historyEmptyMin: 420,
  historyEmptyBottom: 100,
  /** The chart card's locked preview and its metric toggle. */
  previewHeight: 120,
  toggleRadius: 10,
  toggleTab: 36,
  lockPill: 36,
} as const;

/** Border widths. */
export const borderWidth = { outline: 2 } as const;

/** The Today routine carousel: card height and gap in points, and how much of the next card peeks in. */
export const deck = {
  cardHeight: 190,
  gap: 10,
  peek: 30,
  /** The pagination dots: a 6dp dot, a 16dp wide pill for the current one, and the gap between them. */
  dot: 6,
  dotCurrentWidth: 16,
  dotGap: 6,
} as const;

/** The redrawn Train screens (Today, live workout, rest, Offer, Summary, their sheets): sizes in points. */
export const train = {
  /** Side margin of every Train screen. */
  side: 16,
  /** The week strip's day name and its line height. */
  stripDay: 11,
  stripDayLine: 14,
  /** A row of the "In this workout" list and of the rest-day list, and its "No exercises yet" row. */
  listRow: 48,
  restDayRow: 48,
  emptyRow: 44,
  /** The rest-day progress bars (one per planned workout). */
  weekBar: 6,
  /** The live workout: title, thin progress bar, set rows and their columns. */
  title: 30,
  titleLine: 36,
  /** One segment per exercise in the live workout's progress. */
  segment: 4,
  /** The live workout's bottom bar: the square Previous button and the Next button. */
  navButton: 60,
  setHeader: 36,
  setRow: 60,
  setCol: 28,
  weightCol: 70,
  repsCol: 48,
  setNumber: 19,
  setNumberLine: 24,
  setTile: 44,
  tileCorner: 8,
  checkCircle: 36,
  /** The full-screen rest timer. */
  restRing: 260,
  restStroke: 10,
  restTime: 64,
  restTimeLine: 68,
  restAdjustWidth: 88,
  /** The Offer: progress bars, the big Target number. */
  offerBar: 4,
  bigNumber: 64,
  bigNumberLine: 68,
  /** The Summary: stat numbers and a "Next time" row. */
  stat: 28,
  statLine: 32,
  summaryRow: 68,
  /** The "Workout in progress" bar above the tab bar. */
  inProgressBar: 60,
  /** The bottom tab bar: top padding, a tab's height, its icon and label sizes. */
  tabPadTop: 6,
  tabItem: 48,
  tabIcon: 22,
  tabLabel: 11,
  tabLabelLine: 14,
  /** A sheet's text link under its button. */
  sheetLink: 48,
  sheetButton: 52,
  sheetCorner: 16,
} as const;

/** The Choose exercise sheet (Progress): 720 tall, 16 top corners, and a 36 gap above it once the search is focused. */
export const chooseSheet = { height: 720, corner: 16, topGap: 36, grabberWidth: 40, grabberHeight: 5, close: 36 } as const;

/** Minimum touch target, in points. */
export const minTouch = 44;

/** The live Progress chart: line and dot weights, the soft fill, the metric toggle's inset and the empty box. */
export const chart = {
  fillOpacity: 0.12,
  lineWidth: 2.4,
  dotStroke: 1.5,
  dotRadius: 2.6,
  dotSelectedRadius: 5,
  toggleGap: 2,
  togglePadding: 3,
  emptyHeight: 120,
  emptyPaddingX: 28,
  /** No fill: the invisible tap layer and the off toggle tab. */
  clear: "transparent",
} as const;

/** Opacity for interactive states. One disabled value everywhere. */
export const opacity = { pressed: 0.85, disabled: 0.4, locked: 0.5, onAccentSoft: 0.9 } as const;

/** Line heights for text that sets its own size. */
export const lineHeight = {
  /** A chip's text at `fontSize.caption` (a Past workout set chip). */
  caption: 16,
  /** A detail line at `fontSize.caption` (a History row's `5 exercises · 48 min`). */
  detail: 17,
  /** A muted subtitle or section title at `fontSize.small` (a header's subtitle, a History month). */
  subtitle: 18,
  /** A note or caption at `fontSize.small`. */
  small: 19,
  /** A row's main line at `fontSize.label` (a History date, a Past workout exercise name). */
  label: 20,
  /** A paragraph at `fontSize.body`. */
  body: 21,
  /** An empty state's heading at `fontSize.action`. */
  action: 22,
  /** A heading at `fontSize.titleLg` (Choose exercise, the empty Progress heading). */
  heading: 28,
  title: 24,
  /** A bottom sheet's title at `fontSize.title` (`textStyle.sheetTitle`). */
  sheetTitle: 26,
  /** The large title of an in-page screen header at `fontSize.screen`. */
  screenHeader: 30,
  screen: 38,
} as const;

/** Letter spacing for text that sets its own tracking. */
export const letterSpacing = {
  /** A weight shown as a value (a value between − and +): numbers use tight tracking. */
  value: -0.3,
} as const;

/** Shared text styles for headings that set their own size, line height and tracking. */
export const textStyle = {
  /** Big screen heading on a tab (Today, Routines). */
  screenTitle: { fontSize: fontSize.display, lineHeight: lineHeight.screen, letterSpacing: -1 },
  /** Title of a row or card. */
  rowTitle: { fontSize: fontSize.input, lineHeight: lineHeight.title, letterSpacing: -0.4 },
  /** Title of a bottom sheet at the `title` text size (the Exercise setup sheet, the Overload rule panel). */
  sheetTitle: { lineHeight: lineHeight.sheetTitle, letterSpacing: -0.4 },
} as const;

/** The rest panel pinned to the bottom of the live workout: ring size and stroke in points, top corner radius. */
export const restPanel = { ring: 96, stroke: 6, corner: 32, time: 24, timeLine: 28, label: 11 } as const;

/** The Welcome hero illustration (`OnbWelcome`): box and shapes in points. */
export const welcomeHero = {
  height: 380,
  /** Room kept above the hero when the device has no top inset. */
  topInset: 36,
  /** Corner radius of the hero box. */
  corner: 12,
  /** Gap between the hero and the heading block, and inside it. */
  sectionGap: 20,
  textGap: 8,
  /** The muted line under the heading, at `fontSize.lead`. */
  leadLine: 23,
  /** Padding of the Target card and the Set card. */
  targetPadV: 12,
  setPadV: 10,
  setPadRight: 10,
  setGap: 10,
  /** The step badge: gap, padding. */
  badgeGap: 3,
  badgePadV: 3,
  badgePadLeft: 7,
  badgePadRight: 9,
  numeralTracking: -0.8,
  titleTracking: -1.1,
  /** The floating cards' shadow: a green-black at `shadowOpacity`. */
  shadowColor: "#10321E",
  shadowOpacity: 0.12,
  shadowRadius: 16,
  shadowOffsetY: 8,
  shadowElevation: 4,
  disc: 240,
  discLeft: 75,
  discTop: 70,
  ring: 180,
  ringLeft: 105,
  ringTop: 100,
  ringWidth: 22,
  ringOpacity: 0.12,
  targetCardWidth: 196,
  targetCardLeft: 22,
  targetCardTop: 38,
  setCardWidth: 220,
  setCardRight: 22,
  setCardBottom: 44,
  checkCircle: 40,
  /** The big-number text of the Target card. */
  numeral: 26,
  numeralLine: 30,
  /** The step badge and the unit beside the number. */
  badge: 12,
  setNumber: 17,
  title: 38,
  titleLine: 44,
} as const;

/** The Quick start screen (`OnbQuick`): row heights in points. */
export const quickStart = {
  title: 30,
  titleLine: 36,
  /** An answer row, and the Weights row that holds the kg / lb pill. */
  defaultRow: 50,
  unitRow: 56,
  /** A week row, its day label's width and the gap after it. */
  planRow: 56,
  dayWidth: 36,
  weekGap: 14,
  /** Room kept under the content for the pinned Start training button. */
  footerSpace: 120,
  /** Room for the "Answer the questions instead" link under Start training (it reaches a 44 pt target). */
  alternativeHeight: 44,
  titleTracking: -0.9,
  /** Gap between the blocks of the screen. */
  contentGap: 14,
  /** Quick start: the gap between its heading and its two cards, and a card's title-to-card gap. */
  sectionGap: 24,
  sectionTitleGap: 8,
  /** Reminders: the gap between its heading and the time choices. */
  remindersGap: 16,
  /** The fade under Quick start's pinned buttons, and the gap between those buttons. */
  fadeHeight: 170,
  fadeStops: [0, 0.55, 1],
  footerGap: 6,
  /** The heading block's side inset. */
  headingInset: 2,
  /** The heading of Quick start and Your plan (the question screens use `title`). */
  heading: 32,
  headingLine: 38,
  headingTracking: -1,
} as const;

/** Welcome back (frames `DataRestore`, `DataRestoreNotFound`): the gaps and the list rows, in points. */
export const welcomeBack = {
  /** Space under the Back row, and above the list and the Pro section. */
  headerGap: 28,
  sectionGap: 28,
  /** A row of the "What comes back" list, and its check. */
  rowHeight: 50,
  check: 18,
} as const;

/** Your plan (`OnbPlan`): the answers line and the week list, in points. Shares `quickStart` for the heading. */
export const yourPlan = {
  /** Top of the content when the device has no larger top inset (no Back button above the heading). */
  topInset: 76,
  /** The one line of answers under the summary. */
  chipsLine: 19,
  /** Space above the week list, and the note's line under it. */
  listMarginTop: 10,
  noteLine: 19,
  /** A week row: a rest day, a day with a routine, the day label's width, the gap after it and the routine name's line. */
  restRow: 38,
  row: 68,
  dayWidth: 36,
  dayGap: 14,
  nameLine: 20,
  /** Room kept under the content for the pinned Start training button and the link under it. */
  footerSpace: 130,
} as const;

/** Side margin of an onboarding screen and the pinned footer under it (`OnboardingFooter`). */
export const onboardingGutter = 16;

/** The question screens (`OnbGoal`, `OnbExperience` and the rest): header, progress bar, choice cards and the fade, in points. */
export const question = {
  /** Space between the header row, the heading block and the choices. */
  sectionGap: 10,
  headerGap: 6,
  headerHeight: 44,
  /** The progress bar: its height and corner. */
  segmentHeight: 3,
  segmentCorner: 2,
  /** The Back chevron: glyph, and how far its 44 pt box hangs left so the glyph lines up with the gutter. */
  backGlyph: 24,
  backInset: 10,
  /** Space between the header block (row and bar) and the heading. */
  headerMarginBottom: 18,
  /** The heading block's padding and the line under the title. */
  headingPadTop: 8,
  headingPadBottom: 4,
  headingInset: 2,
  leadLine: 22,
  /** The choice list gap and a choice card: least height, padding, gap, icon tile, radio and their glyphs. */
  choiceGap: 8,
  cardMinHeight: 76,
  /** The frame's 10/12/10 padding, less the card's 2 pt border. */
  cardPadV: 8,
  cardPadRight: 10,
  cardPadLeft: 8,
  cardGap: 10,
  /** Corner of a choice card and of its icon tile. */
  cardCorner: 12,
  tileCorner: 10,
  tile: 48,
  tileGlyph: 24,
  radio: 24,
  radioGlyph: 15,
  /** The square checkbox of a multi-select card (Equipment) takes the radio's size and glyph; only its corner differs. */
  checkCorner: 8,
  cardTitleLine: 21,
  cardDescLine: 18,
  cardTextGap: 2,
  /** The info note: corner, padding, glyph and text line. */
  noteCorner: 10,
  notePadV: 10,
  notePadH: 12,
  noteGap: 8,
  noteGlyph: 17,
  noteLine: 19,
  /** Schedule: one row of the day list (height, side padding, gap), its checkbox (size, corner, tick) and the summary's inset. */
  dayRowHeight: 52,
  dayRowPadH: 14,
  dayRowGap: 12,
  dayCheck: 24,
  dayCheckCorner: 6,
  dayCheckGlyph: 14,
  daysLabelInset: 2,
  /** The gap inside the summary under the day list. */
  daysSummaryGap: 2,
  /** Units: a kg / lb card (height, corner, padding, text gap, the radio's inset from the corner), the big "kg" / "lb" and the gap between the cards. */
  unitHeight: 170,
  unitCorner: 12,
  unitPad: 20,
  unitTextGap: 2,
  /** The radio of a kg / lb card (bigger than a choice card's). */
  unitRadio: 26,
  unitRadioInset: 20,
  unitGlyph: 64,
  unitGlyphLine: 60,
  unitGlyphTracking: -3.2,
  unitGap: 12,
  /** Space above the cards, and the line of the note under them. */
  unitPadTop: 10,
  unitNoteLine: 19,
  unitNotePadTop: 6,
  /** Height of the fade under the pinned Continue, and the room left under the content for it. */
  fadeHeight: 130,
  /** Where the fade's three colors (clear, bg, bg) sit: it is solid from the middle down. */
  fadeStops: [0, 0.5, 1],
  footerSpace: 130,
} as const;

/** Shared header pill button and tag family (design polish). */
export const headerPill = {
  /** Visible height; the touch area is `targetHeight`. */
  height: 34,
  targetHeight: 44,
  /** Space between a trailing Pro tag and the pill's right edge. */
  tagInset: 6,
} as const;

export const tag = {
  fontSize: 11,
  lineHeight: 14,
  paddingX: 6,
  /** Pro and info tags: 20 tall, 6 radius. */
  height: 20,
  radius: 6,
  /** New and record tags: 18 tall, 5 radius. */
  progressHeight: 18,
  progressRadius: 5,
} as const;
