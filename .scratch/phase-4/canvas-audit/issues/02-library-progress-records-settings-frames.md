# 02: Library, Progress, Records and Settings frames match the canvas

**What to build:** A lifter sees the canvas's sizes, spacing and copy on the Library variants (including no results), the Progress variants (empty, bodyweight, live chart, Choose exercise states), All records, the Settings reminder states (on, no training days, denied) and the Data screens not marked "Later". Compare each frame with its screen on both platforms; fix every difference or record it as kept on purpose.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Each frame is compared and the result is listed in the ticket's notes.
- [ ] Frames marked "Later" on the canvas (Automatic backups, Export, Keep sheet, Delete all data) are left as they are.
- [ ] `npx tsc --noEmit`, `npx expo lint` and `npx jest` pass.
