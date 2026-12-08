import { welcomeBackProText } from "./welcomeBackProText";

describe("Welcome back Pro row text", () => {
  it("found: 'Unlocked on this phone' with an Active status and no action", () => {
    expect(welcomeBackProText("found")).toEqual({ text: "Unlocked on this phone", right: "active" });
  });

  it("not found: 'Not found on this account' with the Restore purchase link", () => {
    expect(welcomeBackProText("not-found")).toEqual({ text: "Not found on this account", right: "restore" });
  });

  it("checking: says so, with a spinner and no action", () => {
    expect(welcomeBackProText("checking")).toEqual({ text: "Checking for Increment Pro", right: "checking" });
  });

  it("pending and could not check keep their own words and the Restore purchase link", () => {
    expect(welcomeBackProText("pending")).toEqual({ text: "Purchase still processing", right: "restore" });
    expect(welcomeBackProText("could-not-check")).toEqual({ text: "Couldn't check for Pro", right: "restore" });
  });
});
