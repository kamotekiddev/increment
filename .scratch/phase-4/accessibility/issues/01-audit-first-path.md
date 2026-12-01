# 01: Audit the first-logged-set path

**What to build:** Walk every screen on the first-logged-set path (Welcome, Goal, Experience, Schedule, Equipment, Units, Your plan, Quick start, Reminders, Welcome back, Today, Routines and the routine screen, the live workout with its Finish and Discard sheets, the Offer, the Summary) with a screen reader and at the largest text size, and read the code for fixed heights on text rows, line limits, small targets and ungated animations. Write the gap list (missing label, wrong role, missing state, clipped text, target under 44 pt, animation not gated on reduce motion, state carried by colour alone) under an `## Answer` heading in this file, grouped by the ticket that fixes each gap (03 to 10). Fix nothing here.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Every screen on the path is listed with its gaps, or "no gaps found"
- [x] Each gap names the ticket (03 to 10) that owns it
- [x] Text on lighter accent deck layers is reported to ticket 02
- [x] Screens on the path that cannot fit at the largest text size without a redesign are flagged for the owner

## Answer

**How this list was made.** It comes from reading the code of every screen on the path (screen reader props, fixed heights, `numberOfLines`, target sizes against `minTouch`, animations against reduce motion, state carried by colour) and from calculating contrast on the light tokens. Nobody ran VoiceOver or TalkBack, and nothing was run at the largest text size, so each large-text item means "this clips by the code" and each spoken-label item means "this is what the code exposes". Ticket 11's owner phone check covers what code cannot show: the real reading order and wording, whether the `timer` role on the Rest panel chatters, whether the native sheets keep focus inside, how icon glyphs are voiced, and where text really clips. Nothing was fixed.

Two shared pieces cause many items below, so each is fixed once:
- `Button`: `large` is a fixed `height: 56` and `stretch` a fixed 52, so a label that wraps at large text is cut. Owned by ticket 07; tickets 07 and 08 rely on it.
- `PromptHeader` / `PromptSheet`: the title is plain text, not a header. Owned by ticket 06; the workout sheets use it.

### Ticket 02: contrast, and text on the lighter accent deck layers
Light tokens, ratios calculated during this audit (the module in 02 should confirm them):
- White on `accentLayer1` is 2.80 and on `accentLayer2` is 1.61. `RoutineDeck` draws a full `RoutineHeroCard` (caption, name, count, Start pill) inside the depth-1 layer at `opacity = p` (0 at rest, 1 when the top card is dragged 150 pt). At rest nothing shows; mid-drag its white text sits on a tint between `accentLayer1` and `accent`, below 4.5:1 for part of the drag. That layer is `accessibilityElementsHidden` and `pointerEvents="none"`. The depth-2 layer carries no text. So the text is transient and hidden from a screen reader; the owner decision in the spec (darken the text, lighten the layer, or remove the text) applies to this depth-1 reveal.
- White on accent is 6.12; white at `opacity.onAccentSoft` (0.85) on accent is 4.86, which passes with little to spare. List both at a 4.5 floor.
- Pairs that pass and belong on the 4.5 list: muted on bg 4.81, on card 5.30, on sunk 4.60; muted on accentTint 4.51 (by a hair); accent on card 6.12, accentTint 5.21, bg 5.56; danger on card 5.62, bg 5.11, dangerTint 4.92; white on ink 18.9.
- `iconFaint` on card is 3.67 and on bg 3.33: icons only, on the 3:1 list. It is used as a text colour in two places off the path (`PaywallScreen`: the "Not included" dash and the restoring "Restore purchase" label), which fail 4.5. List for 02 and 10.
- Disabled controls draw at `opacity.disabled` (0.4), where muted text is about 1.7:1. Disabled text is exempt by convention; record that in the module as "not listed".

### Ticket 03: live workout labels (set row, Rest timer)
Screen: live workout (`src/app/workout/[id].tsx`, `src/workout/RestPanel.tsx`).
- The done check reads "Set N done" (checkbox, checked state): no weight, reps or unit. Wanted: "Set 2, 60 kg, 8 reps, done"; with empty fields only the set number. A blocked check (`canMarkDone` false) is only `disabled`, with no hint why.
- "Current" is an `accessibilityLabel` on a View that is not `accessible`, so iOS ignores it and Android may read it oddly. The current set is effectively not announced. Fold "current" into the check label.
- The weight and reps fields are named "Set N weight" and "Set N reps" (good) but the weight name has no unit, and nothing groups a row, so Last, weight, reps and check read as four stops with no row context.
- Rest timer: the `timer` element's label changes every second ("Rest, 1 minute 42 seconds left"). Whether VoiceOver or TalkBack re-reads each tick can only be seen on the phone, but the label should be stable and read on focus, not per tick.
- The header title is the elapsed time with the header role, so a heading changes every second and reads as a bare "12:04". Give it a label ("Workout time, 12 minutes").
- Rest panel Skip, -15s and +15s have names; targets are 44 high and about 70 wide: no gap. Chevrons, set check, fields, Finish and the round buttons are 44 to 48: no target gap.
- Finish and Discard sheet titles: see ticket 06 (shared `PromptHeader`).

### Ticket 04: Offer and Summary labels
Offer (`src/app/workout/offer/[id].tsx`):
- Go up and Stay already read "Go up to 62.5 kg" and "Stay at 60 kg", built inline from `loadText`. Move the strings to a pure builder so a test covers them. No wording gap.
- "Offer N of M" is on a progressbar View that is not `accessible`, so it may not be one stop; the visible "N of M" text beside it is read separately. Make one accessible element.
- The "Next time" card is two bare Target texts with an arrow icon between, so a screen reader hears two Targets with no "from" and "to". Label it as one ("Next time, 60 kg x 8, going up to 62.5 kg x 8").
- Go up is filled and Stay outlined, both with text: no colour-only gap.
Summary (`src/app/workout/summary/[id].tsx`):
- Each stat reads value then label as separate stops ("12 m", "Duration"). Make each stat one element, label first ("Duration, 12 minutes"). "Workout complete" is a separate stop above the title header.
- Each exercise card is several stops (name, record pills, outcome pill, line, "Next time", Target). Make a card one element or give it a clear order: name, outcome, records, line, next Target.
- Outcome is a Pill with text: no colour-only gap. Done is 56 pt: no target gap.

### Ticket 05: onboarding labels, roles and state
- Welcome: two named buttons, header title, hero hidden: no gap.
- Goal, Experience, Equipment, Units, Reminders (`ChoiceCard`, `UnitSquare`): role radio or checkbox, selected or checked state, name "title, description": no gap. Equipment's group has role `none`, so "Equipment" is not spoken as a group name; the question title carries it. Low priority.
- Question shell: Back and Skip are named, 44 or more (Skip `minHeight` 44 plus slop), progress bar has a step label, title is a header. Skip clears the answers and opens Quick start with no hint: add an `accessibilityHint`.
- Schedule: the 2 to 6 count grid is a radio group (good). The day picker is seven checkboxes named "Sun" to "Sat" (abbreviations; prefer full names). "Which days?" is a header but nothing groups the days. The refusal notice is announced (iOS announce, Android live region): good. The "N days a week" hint is in `InfoNote` (a plain View) and is not announced when the count changes: gap.
- Your plan: each row is one stop "name, days. subtitle" (good); the subtitle carries the exercise count. The spec wants a pure builder (seam B) shared with Quick start and Routines. The chips read "Based on: ..." (good). Start training and the build-own link are named, 44 pt; the error has role `alert`.
- Quick start: plan rows are `accessible` with no label (children read in order, mostly fine; give them the same builder). Answer rows read "label: value, default" with a hint (good). The kg/lb control is a radio group with selected state (good).
- Reminders: radios in a group (good). "Other" opens a native sheet whose title is plain text (ticket 06). While `busy` the buttons go disabled with no spoken change. Low priority.
- Welcome back: the Pro row is one element with a polite live region (good); the restore row is named; Done and Back to Welcome are buttons: no gap.
- Target under 44 pt: the Schedule day buttons are `flex: 1` in a row of seven. On a 360 dp phone (320 content, six gaps of 6) each is about 40.6 wide by 48 high, under 44 wide. Hit areas cannot overlap, so this needs a smaller gap or a different layout; if neither fits, report to the owner (see ticket 07 for the large-text side of the same row).

### Ticket 06: Today, Routines, routine screen labels, roles and state; sheets
- Today title is a header; the Settings button is named, 48.
- Deck: "Routine N of M, name" sits on the dots row below the card, not on the card. The card reads caption, name, count, then Start. Put the position with the card. The "next" action is on two elements (card wrapper and dots row); keep one, on the card. The visible "1 of 3 - swipe" text is replaced by the label for a screen reader: fine.
- The Start workout pill is named ("Start <name>") but has `paddingVertical` only, no `minHeight`: about 44 at default text. Add `minHeight: minTouch`.
- Week strip: each day is one stop ("Mon 12, today, workout done"): good.
- Rest day, No days and No routine cards: titles ("Recover today", "No training days set", "No routine yet") have no header role. Their buttons are named.
- The preview card under the deck: the name and the Target are separate stops; merge each row.
- `InProgressBar` (above the tab bar): the label "Resume workout in progress" replaces the visible routine name and time; add them.
- Tab bar: role tab, name, selected state: no gap.
- Routines list: `RoutineRow` is a button with no `accessibilityLabel`, so it reads its children and the locked state is only an icon and a "Pro" pill. Use the pure row builder ("name, days, N exercises") and say "locked" when locked.
- Routine screen: exercise rows are named "Edit <exercise>" and drop the sets and reps the row shows; add the subtitle. `DayPicker` has no group or label ("Repeat on (optional)" is a separate stop) and uses abbreviations; give the group a name and use full day names. The name field's error is plain text with no alert role or live region, so an invalid name is not announced: gap. Reorder, Cancel, Done and the move arrows are named.
- Sheets: `PromptHeader`'s title has no header role and its round icon is not hidden, so a sheet opens on an icon glyph and a title that is not a header. Make the title a header and hide the icon. Content behind the sheet is the native `BottomSheet`'s job (`@expo/ui`): cannot be confirmed from code, goes to the phone check. Affects Finish, Discard, Resume or Discard, Reminder time, Delete routine, Limit.
- Target: `DayPicker` is 46 high and `flex: 1` wide, about 40 wide on a 360 dp phone (same as Schedule). The rest are 44 or more.

### Ticket 07: large text, onboarding, Today and Routines
Each item clips or overlaps by the code (fixed height, or no scroll). The phone check confirms which are real.
- `Button` (shared): fixed 56 and 52 heights; change to `minHeight`. Touches Welcome, Continue, Start training, Turn on reminders, Done, New routine and every sheet.
- Welcome: not a scroll view. The hero is a fixed 380 pt, the title 38 pt, and the two buttons are `position: absolute`. At large text the title and lead run under the buttons. Needs a scroll view or a smaller hero: owner (below).
- Question screens: scroll views with a fixed `question.footerSpace` (130) under the pinned Continue; a taller Continue or a wrapped heading can leave the last card under the fade. `headerHeight` 48 is fixed on the Back, progress and Skip row. Choice cards use `minHeight` (good).
- Schedule: the seven day buttons (48 high, 1/7 of the width, `numberOfLines={1}`) cannot hold "Wed" at 200%; the count cells are 64 high with a 24 pt digit. Owner (below).
- Units: the two squares are a fixed 170 high holding a 44 pt "kg", a title and a label plus padding; at large text the stack is taller than 170. Make `minHeight`.
- Your plan, Quick start, Reminders: footer space is a fixed number and the footer is absolute, so the buttons and link grow upward over the last rows. Rows use `minHeight` (good).
- Welcome back: not a scroll view, content then an absolute footer; likely to reach the buttons at 200%.
- Today deck: `deck.cardHeight` is 200 (container 228), holding a caption, a 28 pt heading (`numberOfLines={1}`), the count and the Start pill. At large text the content exceeds 200 and the Start pill is clipped or pushed out, the case the spec says must never happen; the name is also cut to one line. Owner (below).
- Today week strip: seven equal columns with a day name (`numberOfLines={1}`), a number and a dot; at 200% the names do not fit in about 41 pt. Owner (below).
- Today "Next: name" and the preview rows use `numberOfLines={1}` with the Target beside the name; allow the name to wrap.
- `TabButton` has a fixed `height: 44` with a label beside the icon when active; make `minHeight` (the in-progress bar already measures the tab bar with `onLayout`).
- Routines: `RoutineRow` name is `numberOfLines={1}`; the preview has two lines: fine.
- Routine screen: exercise rows are a fixed `size.row` (66) with a one-line name and a caption; `NameField` is a fixed 56 high with a 22 pt font; `DayPicker` is a fixed 46 high with seven in a row (same problem as Schedule). Reorder rows use `minHeight` (good).

### Ticket 08: large text, live workout, Offer and Summary
- Live workout set row: fixed widths (Set 30, weight 72, reps 52, check 44) and each field is a fixed 44 high with an 18 pt font. At 200% the field text is 36 pt: "62.5" needs about 80 pt in a 72 pt box and 44 pt of height, so numbers clip, and the one-line Last column shrinks to nothing. Five columns cannot fit about 335 pt at 200%. This is a redesign: owner (below).
- Live workout header: Back (48), the time, Finish (a fixed 44 high pill) and More (48). At large text the time and Finish compete for the row, and Finish's text clips. Make Finish `minHeight`.
- Exercise name header and the Target banner wrap (no limits): fine.
- Rest panel: the ring is a fixed 96 pt holding a 24 pt m:ss and an 11 pt "rest". At 200% "1:42" is about 100 pt wide, wider than the ring. The three adjust buttons (about 70 pt wide, 44 high, fixed) are tight; the panel is absolute at the bottom (its height is measured, good) but can cover half the screen at large text. Owner (below).
- Finish, Discard and Resume sheets use `Button large/stretch` (fixed heights, ticket 07 fixes the root); the native sheet sizes to its content, so confirm on the phone that a tall sheet scrolls.
- Offer: not a scroll view. The header block, a 42 pt Target, the explanation and two fixed 56 pt buttons sit in a flex column. At large text the content exceeds the screen and the buttons can be pushed off it; Go up and Stay are the only way forward and Android back is disabled here, so this is the most serious item on the path. Wrap in a scroll view with the buttons reachable.
- Summary: three Stats in a row (`flex: 1`, 24 pt value) at 200% need more than the card width (for example "1234.5 kg"). Stack them at large text. The exercise card's name shares a row with a pill group capped at 55% width: the name gets 45% and wraps tall, which is acceptable. The scroll view with a pinned Done is fine.

### Ticket 09: reduce motion and colour-only state
Animations found: `RoutineDeck` (fly-off, spring-back, tilt, layer reveal), `RestPanel` (Reanimated ring: a 200 ms settle, then a linear drain), `SettingsSwitch` (off the path). Offer and Summary have none. Screen transitions use the navigator default.
- `RoutineDeck` reads reduce motion, but only the fly-off duration becomes 0. The spring-back after a short drag is still animated. Gate it. The tilt and reveal follow the finger (user driven, acceptable).
- `RestPanel` ring is not gated. With reduce motion on, drop the settle and the continuous drain (the m:ss carries the time).
- Stack transitions: iOS honours the system setting; whether Android's slide does is for this ticket to settle on the phone, and to set `animation: "none"` if not.
- Colour-only state on the visible side (spoken state is fixed in 03 to 05):
  - Set done check: ring to tinted fill and grey tick to accent tick, the tick drawn in both states. Make done a solid accent circle with a white tick, or hide the tick until done.
  - Current set: only an accent border on the row (its weight and reps tiles are also sunk, a second cue). Add a marker.
  - Day pickers (Schedule and routine screen): selected is an accent fill or tint against white, with the text colour changing. Add a check or underline.
  - Week strip: a done day is a tint and accent text with no mark. Add a tick.
  - Already have a second cue, no gap: choice cards and unit squares (filled radio with a tick), deck dots (wider current dot), Offer buttons (filled vs outlined, with text), outcome pills (text), Welcome back Pro row (check vs lock, with text), locked routines (lock icon and "Pro").

### Ticket 10: other screens (labels and 44 pt targets)
Not read in this audit beyond the shared parts; the ticket can start from a grep of `Pressable` without a label or with a short side. Known from the shared components read here:
- `Segmented compact` (the kg | lb pill in Settings) is 46 by 32 with `hitSlop` 4, so its target is 40 high: under 44.
- The Settings steppers (`WorkoutCard`), Progress chips, `ReminderCard` and library chips already use `hitSlop` to reach 44: the model for the rest.
- `PaywallScreen` uses `iconFaint` as a text colour in two places (ticket 02).
- `DataRow` is fine (named, `minHeight` 66).

### Screens with no gaps beyond the shared items
Experience (same as Goal), Equipment and Units (spoken side only), Welcome back (spoken side only), the Offer buttons (spoken side only). No screen on the path is fully clean once large text is counted.

### For the owner: a redesign is needed before any layout change
1. Live workout set row at the largest text size (ticket 08): five columns cannot fit. Choose two lines per set, or hide Last at large text.
2. Today deck card at the largest text size (ticket 07): the fixed 200 pt card cannot hold the name, count and Start pill. Choose a taller card, a wrapping name, or a plain card at large text.
3. The seven-day pickers on Schedule and the routine screen, and the Today week strip (tickets 05 and 07): seven columns cannot hold day names at 200%, and are under 44 pt wide on a 360 dp phone.
4. Rest panel ring (ticket 08): move the m:ss out of the ring or let the ring grow.
5. Welcome (ticket 07): the fixed hero plus pinned buttons need a scroll view or a smaller hero.
6. Deck layer text (ticket 02): darken the text, lighten the layer, or remove the text on the depth-1 reveal.

## Comments
