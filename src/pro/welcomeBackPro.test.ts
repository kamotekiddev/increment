import { welcomeBackPro } from "./welcomeBackPro";

const owned = { kind: "owned", productId: "pro_lifetime", proof: "t", state: "purchased" } as const;
const pending = { kind: "owned", productId: "pro_lifetime", proof: "t", state: "pending" } as const;

describe("Welcome back Pro row", () => {
  it("says checking, with no Restore purchase, until the check has an answer", () => {
    expect(welcomeBackPro({ isPro: false, answer: null })).toEqual({ state: "checking", showRestore: false });
  });

  it("shows found with no Restore purchase when Pro is unlocked", () => {
    expect(welcomeBackPro({ isPro: true, answer: owned })).toEqual({ state: "found", showRestore: false });
  });

  it("keeps found while a later check runs, since the cached row already says Pro", () => {
    expect(welcomeBackPro({ isPro: true, answer: null })).toEqual({ state: "found", showRestore: false });
  });

  it("keeps found when the store cannot be reached but the cached row says Pro", () => {
    expect(welcomeBackPro({ isPro: true, answer: { kind: "no-answer" } }).state).toBe("found");
  });

  it("shows not found with Restore purchase when the store says nothing is owned", () => {
    expect(welcomeBackPro({ isPro: false, answer: { kind: "not-owned" } })).toEqual({ state: "not-found", showRestore: true });
  });

  it("says pending, with Restore purchase to check again, while a purchase is still processing", () => {
    expect(welcomeBackPro({ isPro: false, answer: pending })).toEqual({ state: "pending", showRestore: true });
  });

  it("shows could not check with Restore purchase when the store gave no answer", () => {
    expect(welcomeBackPro({ isPro: false, answer: { kind: "no-answer" } })).toEqual({ state: "could-not-check", showRestore: true });
  });
});
