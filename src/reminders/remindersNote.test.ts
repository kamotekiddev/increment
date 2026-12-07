import { remindersNote } from "./remindersNote";

describe("remindersNote", () => {
  it("joins several days with 'and'", () => {
    expect(remindersNote("Mon, Tue, Thu, Fri")).toBe("Rings on Mon, Tue, Thu and Fri, the days set on your Routines.");
  });
  it("leaves a single day alone", () => {
    expect(remindersNote("Wed")).toBe("Rings on Wed, the days set on your Routines.");
  });
  it("joins two days", () => {
    expect(remindersNote("Mon, Thu")).toBe("Rings on Mon and Thu, the days set on your Routines.");
  });
  it("says every day", () => {
    expect(remindersNote("Every day")).toBe("Rings every day, the days set on your Routines.");
  });
  it("asks for days when there are none", () => {
    expect(remindersNote(null)).toBe("No training days yet. Set days on a Routine.");
  });
});
