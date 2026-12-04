import { LOCKED_ROUTINE_NOTE, WORKOUT_NOTE } from "./lockedRoutineText";

describe("routine notes", () => {
  it("read as in the design", () => {
    expect(LOCKED_ROUTINE_NOTE).toBe("Locked. Unlock Pro to start or edit it.");
    expect(WORKOUT_NOTE).toBe("Workout in progress. Finish or discard it to edit this routine.");
  });
});
