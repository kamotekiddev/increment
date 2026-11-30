import { cancelRoutinesLanding, requestRoutinesLanding, takeRoutinesLanding } from "./landing";

describe("post-onboarding landing", () => {
  afterEach(cancelRoutinesLanding);

  it("lands on Today unless Routines was requested", () => {
    expect(takeRoutinesLanding()).toBe(false);
  });

  it("hands out a Routines request once", () => {
    requestRoutinesLanding();
    expect(takeRoutinesLanding()).toBe(true);
    expect(takeRoutinesLanding()).toBe(false);
  });

  it("a cancelled request (the finish failed) is forgotten", () => {
    requestRoutinesLanding();
    cancelRoutinesLanding();
    expect(takeRoutinesLanding()).toBe(false);
  });
});
