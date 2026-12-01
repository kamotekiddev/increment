# Plan generator and Your plan: spec

**Status:** built on `feature/plan-generator` (tickets 01 to 05); owner phone check pending (ticket 06)

Phase 4 feature 3 (see `.scratch/phase-4/map.md`). Built on its own branch from `main`, after feature 2 (Questions, PR #40) and the free routine limit ticket (3, resolved). It ends with something usable on a phone: Get started walks the five questions, Your plan shows a split built from the answers, and Start training creates it.

> **Temporary by design.** Feature 4 comes after this one, so one thing here is a stand-in:
> **Start training opens Today.** Feature 4 puts the Reminders step between Start training and Today when the plan has routine days. Until then, Start training (on Your plan and on Quick start) finishes onboarding and opens Today, as Quick start does now.

## Problem Statement

A new lifter answers five questions (Goal, Experience, Schedule, Equipment, Units) and nothing changes. Units' Continue opens Quick start, which still shows the one hard-coded Starter plan: a lifter who ticked Bodyweight only, or 5 days a week, or Get stronger, gets the same Full gym Full body A/B routines as everyone else. The answers are collected and thrown away.

## Solution

The answers build the plan. Units' Continue opens **Your plan**: "Your plan is ready", a line naming the split and the days a week, chips repeating the answers, the routines with their days and exercise counts, and **Start training**. Start training creates those routines, saves the unit and marks onboarding done in one step. A second link, "I'll build my own routines", skips the plan and opens the app empty.

The same generator feeds Quick start, so the plan rows there follow the draft too (the defaults after Skip, the lifter's answers if they changed a row). Skipping the questions still gives exactly today's Starter plan.

## User Stories

1. As a new lifter, I want Continue on Units to open a plan built from my answers, so that the questions were worth answering.
2. As a new lifter, I want the plan to say what split I got and how many days a week ("An Upper/Lower split, 2 days a week."), so that I understand it at a glance.
3. As a new lifter, I want chips repeating my Goal, Experience, days, Equipment and unit on the plan screen, so that I can see what the plan is based on.
4. As a new lifter, I want 2 days a week to give me Upper and Lower, so that each muscle gets trained across my short week.
5. As a new lifter, I want 3 days a week to give me Full body A, B, A, so that I train everything often without a long week.
6. As a new lifter, I want 4 days a week to give me Upper, Lower, Upper, Lower, so that I train each half twice.
7. As a new lifter, I want 5 or 6 days a week to give me Push, Pull, Legs repeated, so that a bigger week is split sensibly.
8. As a new lifter, I want each routine placed on the weekdays I ticked, in order, so that the plan lands on the days I can train.
9. As a new lifter who ticked odd days (Tue, Thu, Sat), I want the routines on those days, so that I am not forced onto Mon, Wed, Fri.
10. As a new lifter, I want each routine row to show its day or days, name, what it trains and how many exercises it has, so that I know what is in it before I start.
11. As a new lifter, I want 4 exercises per routine when I am just starting and 5 otherwise, so that the plan is not too long for a beginner.
12. As a new lifter, I want my Goal to set the sets, rep range and rest (Get stronger: 4 × 3–6, 2:30; Build muscle: 3 × 8–12, 1:30; Stay fit: 3 × 10–15, 1:00; Lose fat: 3 × 8–12, 1:00), so that the plan trains for what I asked.
13. As an experienced lifter, I want one extra set on every exercise, so that the plan is not too easy.
14. As a lifter with only dumbbells, I want a plan made only of exercises I can do with dumbbells or my body, so that I never get an exercise I cannot do.
15. As a lifter with a home gym and a barbell, I want barbell exercises in the plan but no machines or cables, so that it fits my garage.
16. As a lifter who ticked Bodyweight only, I want a plan of bodyweight exercises, so that I can start with nothing.
17. As a lifter who ticked several equipment options, I want the richest one to decide the plan, so that I get the best plan my equipment allows.
18. As a lifter who ticked no equipment, I want the plan to be a Full gym plan, so that I am not stuck.
19. As a new lifter, I want the Overload rule and Jump left at the app defaults, so that the plan has no extra settings to understand.
20. As a free lifter, I want every plan to fit the free routine limit, so that Start training never hits the Pro pop-up.
21. As a new lifter, I want Start training to create all the routines, save my unit and mark onboarding done together, so that I never land in a half-set-up app.
22. As a new lifter who taps Start training twice, I want the plan created once, so that I never get duplicate routines.
23. As a new lifter, I want Start training to open Today with my routines on the week strip, so that I can start my first workout.
24. As a new lifter, I want a note that starting weights are my own to choose and Increment will say when to add more, so that I know the plan holds no weights.
25. As a lifter who prefers my own routines, I want "I'll build my own routines" to skip the plan, so that I am not forced into a split.
26. As a lifter who builds my own routines, I want my unit saved and onboarding marked done, so that I do not see onboarding again.
27. As a lifter who builds my own routines, I want no routines created, so that the app starts empty.
28. As a new lifter, I want Back on Your plan to return to Units with my answers kept, so that I can change one.
29. As an Android lifter, I want the system back button on Your plan to do the same, so that it behaves as I expect.
30. As a new lifter, I want nothing saved until Start training or "I'll build my own routines", so that leaving the screen creates nothing.
31. As a new lifter who kills the app on Your plan, I want to start again at Welcome, so that I never land in a half-set-up app.
32. As a new lifter who skipped the questions, I want Quick start's plan rows to be exactly today's Starter plan, so that skipping stays predictable.
33. As a new lifter who changed an answer on a Quick start row, I want Quick start's plan rows to follow it, so that the plan and the answers never disagree.
34. As a new lifter on Quick start, I want Start training to create the plan shown there, so that what I see is what I get.
35. As a new lifter who changed an answer from a Quick start row, I want Continue after Units to return to Quick start, so that I do not see a second plan screen.
36. As a new lifter, I want Your plan to look right in light and dark and in kg and lb, so that it matches my phone.
37. As a new lifter, I want the tab bar and in-progress bar hidden on Your plan, so that I cannot wander into an empty app.
38. As a new lifter, I want 44 pt targets on both buttons and the routine rows, so that nothing is hard to tap.
39. As a new lifter using a screen reader, I want each row and chip announced with its text, so that I can read the plan without seeing it.
40. As a lifter who finished onboarding, I want never to see Your plan again, so that the flow runs once.
41. As the owner, I want one generator that turns a questions draft into a plan, so that Quick start, Your plan and the saved routines can never disagree.
42. As the owner, I want the generator pure, with the exercise lists as data, so that every rule is tested without a screen or a database.
43. As the owner, I want a test that every listed exercise exists in the seeded library and fits its equipment level, so that a library change cannot silently break a plan.
44. As the owner, I want a test that no plan has more routines than the free limit, read from the constant, so that raising or lowering the limit is caught.
45. As the owner, I want a test pinning the default draft's plan to the current Starter plan, so that skipping the questions never changes.
46. As the owner, I want the hard-coded Starter plan constant deleted, so that nothing else knows a plan.

## Implementation Decisions

- **Same module, one new piece: the plan generator.** The onboarding module gains a pure generator: it takes a questions draft and returns a plan as plain data. A plan is a list of routines, each with a name, a days bitmask (Monday = bit 0), a list of library exercise names in order and one setup (sets, rep min, rep max, rest). It reads nothing from the database, React or the clock. It replaces the hard-coded Starter plan, which is deleted; nothing else knows the plan. Interface (names indicative): `generatePlan(draft)` and a small summary helper for the screens (split name, days a week, chips, row text).
- **Starter plan equality.** `generatePlan(defaultDraft())` must equal today's Starter plan exactly: Full body A on Mon and Fri with Barbell Squat, Barbell Bench Press - Medium Grip, Bent Over Barbell Row, Barbell Shoulder Press; Full body B on Wed with Romanian Deadlift, Dumbbell Bench Press, Wide-Grip Lat Pulldown, Leg Press; 3 sets, 10 to 15 reps, rest 60 s. So the Full gym Full body A and B lists start with those four names, in that order. A test pins this.
- **Split from the Schedule answer** (the count of ticked days; the draft already provides it and the split name):

| Days | Split | Routines |
|---|---|---|
| 2 | Upper/Lower | Upper, Lower |
| 3 | Full body A/B | Full body A, Full body B |
| 4 | Upper/Lower | Upper, Lower |
| 5 or 6 | Push/Pull/Legs | Push, Pull, Legs |

- **Which routine on which ticked day.** Ticked days are taken in weekday order (Monday first) and assigned by position. A routine's days are the days it lands on, as one bitmask:

| Ticked days | Routine order across them |
|---|---|
| 2 | Upper, Lower |
| 3 | A, B, A |
| 4 | Upper, Lower, Upper, Lower |
| 5 | Push, Pull, Legs, Push, Pull |
| 6 | Push, Pull, Legs, Push, Pull, Legs |

  Example: 3 days ticked as Tue, Thu, Sat gives Full body A on Tue and Sat, Full body B on Thu. Example: 5 days Mon to Fri gives Push on Mon and Thu, Pull on Tue and Fri, Legs on Wed. Routines are created in the order Upper, Lower / A, B / Push, Pull, Legs.
- **Equipment levels.** The four Equipment options are four levels, each with an allowed set of the library's `equipment` values:

| Level | Allowed library equipment |
|---|---|
| Full gym | all |
| Home gym with a barbell | barbell, ez bar, dumbbell, kettlebell, bodyweight |
| Dumbbells only | dumbbell, kettlebell, bodyweight |
| Bodyweight only | bodyweight |

  The richest ticked option wins, in the order Full gym, Home gym with a barbell, Dumbbells only, Bodyweight only. No option ticked means Full gym (the rule already stored on the draft). Equipment never mixes levels: a lifter who ticked Home barbell and Dumbbells gets the Home barbell lists.
- **28 hand-written exercise lists:** 7 routine types (Upper, Lower, Full body A, Full body B, Push, Pull, Legs) × 4 levels. Each list holds 5 library exercise names in a fixed order; the first 4 are the Just starting list. The lists are data, written by the owner or the build and reviewed by the owner (rule 8: no guessing a product choice). Exercise count per routine: Just starting uses the first 4, Some experience and Experienced use all 5.
- **Setup from Goal and Experience** (sets × rep range, rest):

| Goal | Sets (Just starting, Some experience) | Experienced | Rep range | Rest |
|---|---|---|---|---|
| Get stronger | 4 | 5 | 3–6 | 150 s |
| Build muscle | 3 | 4 | 8–12 | 90 s |
| Stay fit and healthy | 3 | 4 | 10–15 | 60 s |
| Lose fat | 3 | 4 | 8–12 | 60 s |

  The setup is the same for every exercise in the plan. The Overload rule is the app's default for each exercise's load type and the Jump stays unset (2.5 kg / 5 lb), as in Quick start today.
- **Free limit.** Every plan has at most 3 routines. A test reads the limit from the free routine limit constant, not a typed 3. The finish call does not check Pro: onboarding creates routines directly, as Quick start does now.
- **One finish call, generalised.** `finishQuickStart` becomes a finish that takes the plan and the unit: in one all-or-nothing transaction it creates the plan's routines and exercises, saves the unit and sets the onboarded flag. A missing library exercise rolls everything back and rethrows. It does nothing once onboarded (a double tap or retry never adds the plan twice). A second finish creates no routines: it saves the unit and sets the flag only, for "I'll build my own routines". Both use the existing routine-creation inserts.
- **Your plan screen** (route outside the tabs, like Welcome and the questions; frame `OnbPlan`): a check badge, "Your plan is ready", one muted line ("An Upper/Lower split, 2 days a week."), chips repeating the answers (Goal, Experience, "N days", Equipment, unit), a card of routine rows, an info note, a pinned **Start training** and a text link "I'll build my own routines". No progress bar (the frame has none). Each row shows the day badge (all the routine's days, in the wording the Routines tab already uses), the routine name, a muscles line and "N exercises". The Equipment chip names the level the plan used (an empty selection reads Full gym), so it never claims equipment the plan does not use. Colors, type and spacing come from design tokens.
- **Flow and routing:**

| From | Goes to |
|---|---|
| Units, Continue (first run) | Your plan (replaces feature 2's stand-in) and marks the draft answered |
| Units, Continue (question opened from a Quick start row) | back to that Quick start, as now |
| Your plan, Back or Android back | Units, draft kept |
| Your plan, Start training | creates the plan, saves the unit, marks onboarded, opens Today (temporary, feature 4) |
| Your plan, "I'll build my own routines" | saves the unit and the onboarded flag, creates no routines, opens Routines |
| Quick start, Start training | creates the plan shown on Quick start, as above |

  Skip on a question still clears the draft and opens Quick start. The "Default" tag rule is unchanged: a draft counts as answered from Units' Continue.
- **Quick start changes.** Its plan rows read the generator for the current draft instead of the constant, so the rows and Start training match the answers. With defaults they are today's two rows. Everything else on Quick start stays as built in feature 2.
- **Nothing is written before a finish call.** Your plan reads the draft and the generator only. No migration, no new column, nothing in the backup file. Killing the app discards the draft and the flow restarts at Welcome.
- **Docs in the same change:** `docs/screens.md` (Your plan built; Quick start's plan rows follow the answers; the Units, Continue destination), `docs/architecture.md` (the generator, the lists and the generalised finish call), `docs/decisions.md` (the day assignment, the equipment levels and "richest wins", the experience rule, "I'll build my own routines", the Reminders stand-in), `docs/product.md` if the onboarding line changes, and `.scratch/phase-4/map.md` (feature 3 status). No ADR: reversible and nothing surprising.
- **Canvas:** not edited here; the owner updates it (see Further Notes).

## Testing Decisions

- A good test checks behavior through the onboarding module: the generator's output for a draft, and the finish call against a real test database. It never tests a screen or mocks the database. It matches how features 1 and 2 are tested.
- **The one seam** is the onboarding module: the pure plan generator plus the generalised finish call against `createTestDb()`.
- Cases to cover:
  - the default draft's plan equals the Starter plan exactly (names, order, days, 3 × 10–15, 60 s);
  - the split, routine names and routine count for each of 2, 3, 4, 5 and 6 days;
  - day assignment by position, including a hand-ticked example (Tue, Thu, Sat) and 5 days Mon to Fri;
  - Goal × Experience gives the sets, rep range and rest in the table, with Experienced +1 set;
  - Just starting gives 4 exercises per routine, the others 5, and the first 4 are the same list;
  - the richest ticked equipment wins and an empty selection is Full gym;
  - **invariants over all 28 lists:** every name is a seeded, non-custom library exercise; every exercise's equipment is allowed at its level; every list has 5 entries with no repeats; no plan has more than the free limit's routines;
  - the finish call with a plan creates exactly those routines, exercises, days, setup and unit, and sets `isOnboarded`; a missing exercise rolls everything back; a second call creates nothing;
  - the finish call without a plan creates no routines, saves the unit and sets `isOnboarded`;
  - the generator reads only the draft: the same draft always gives the same plan.
- Prior art: `onboarding.test.ts` (finish against `createTestDb()`, rollback, repeat), `questionsDraft.test.ts` (pure draft rules), `quickStartText.test.ts` (pure text), `library.test.ts` (the seeded library).
- Not tested in Jest: Your plan and the real flow. The owner checks them by hand on an iOS and an Android phone: Get started through Your plan for 2, 3, 4 and 5 days, each equipment level, Back, Android back, killing the app, Start training, "I'll build my own routines", Quick start after Skip and after changing a row, light and dark, kg and lb.

## Out of Scope

- The Reminders step and Welcome back (feature 4). Start training opens Today until then.
- Editing the plan on Your plan (swapping exercises, changing days). The lifter edits routines in the Routines tab afterwards.
- Setting starting weights. The plan holds no weights; the first workout's Targets come from the engine as they do for any routine.
- A Pro-only or custom-exercise plan, and exercises beyond the seeded library.
- Adding library exercises (see the Bodyweight risk below).
- The accessibility pass and haptics (features 5 and 6).
- Updating the design canvas.

## Further Notes

- **"I'll build my own routines" is my call, not decided anywhere.** The frame links it to a routine screen. I chose: save the unit and the onboarded flag, create no routines, open the Routines tab. It needs the owner's OK (product rule 8). Feature 4 depends on it: with no routine days the Reminders step is skipped.
- **Frame conflicts (the map wins, the owner fixes the canvas):** `OnbPlan` shows 6 and 5 exercises (the map says 4 or 5), "Upper, Lower" with a comma (the map says Upper/Lower), and an Equipment chip "Full gym + dumbbells" (the plan uses the richest level only). `OnbQuick` also shows 5 exercises and different row text.
- **The info note needs checking.** The frame says "Starting weights are light on purpose. Log your first week and Increment will tell you when to add more." The plan stores no weights, so check how the first workout's Target behaves before keeping that copy. The spec's story 24 only requires a note that the weights are the lifter's own to pick.
- **The chevron on the routine rows is unspecified.** The routines do not exist until Start training, so a row cannot open a routine. I leave the rows non-navigable (no chevron) and the exercise names are not listed here (Quick start's rows list them). The owner can veto this and ask for an expandable row.
- **Quick start follows the answers now.** Feature 2 accepted a visible mismatch (answers shown, plan fixed). Feeding Quick start from the generator removes it; a lifter who changes a row sees the plan change. Skipping still gives exactly the Starter plan.
- **Risk: the Bodyweight lists are thin.** The library has push-up and dip variants, pull-ups, chin-ups, hyperextensions, a bodyweight squat, glute bridges and core work, but no bodyweight row, lunge or calf raise. The Pull and Legs lists will need padding with hyperextensions and core work, or the library needs new entries. I flag it and do not decide it. Pull-ups also assume a bar.
- **Oddity, noted only:** Get stronger with Bodyweight only gives push-ups at 4 × 3–6, which follows the map but reads oddly.
- **Muscles line and names:** the muscles text per routine type (for example "Chest, back, shoulders, arms") is fixed copy, taken from the frame for Upper and Lower and written in the same style for the other five.
- Tickets are not written yet. Next step is `/to-tickets` on this spec.
