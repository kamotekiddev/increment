# 01: Audit the first-logged-set path

**What to build:** Walk every screen on the first-logged-set path (Welcome, Goal, Experience, Schedule, Equipment, Units, Your plan, Quick start, Reminders, Welcome back, Today, Routines and the routine screen, the live workout with its Finish and Discard sheets, the Offer, the Summary) with a screen reader and at the largest text size, and read the code for fixed heights on text rows, line limits, small targets and ungated animations. Write the gap list (missing label, wrong role, missing state, clipped text, target under 44 pt, animation not gated on reduce motion, state carried by colour alone) under an `## Answer` heading in this file, grouped by the ticket that fixes each gap (03 to 10). Fix nothing here.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Every screen on the path is listed with its gaps, or "no gaps found"
- [ ] Each gap names the ticket (03 to 10) that owns it
- [ ] Text on lighter accent deck layers is reported to ticket 02
- [ ] Screens on the path that cannot fit at the largest text size without a redesign are flagged for the owner

## Comments
