import type { StoreAnswer } from "./entitlementDecision";

/** What Welcome back's Pro row shows. */
export type WelcomeBackProState = "checking" | "found" | "pending" | "not-found" | "could-not-check";

export interface WelcomeBackProInputs {
  /** Effective Pro from the one Pro store (the cached row until the store answers). */
  isPro: boolean;
  /** The store's answer to the check this screen is waiting on, or null while that check is running. */
  answer: StoreAnswer | null;
}

export interface WelcomeBackProRow {
  state: WelcomeBackProState;
  /** Restore purchase is offered (pending, not found and could not check). */
  showRestore: boolean;
}

/**
 * The Pro row on Welcome back, from the existing Pro state and the store's answer. Pro found wins over
 * everything else (the store decides Pro, ADR 0004, and a cached Pro stays Pro when the store is
 * unreachable). Otherwise the row says checking until the check has answered, never "not found" early.
 * A pending payment is not Pro yet, but it is not "not found" either (the Paywall tells them apart too), so it has its own state.
 */
export function welcomeBackPro({ isPro, answer }: WelcomeBackProInputs): WelcomeBackProRow {
  if (isPro) return { state: "found", showRestore: false };
  if (answer === null) return { state: "checking", showRestore: false };
  if (answer.kind === "no-answer") return { state: "could-not-check", showRestore: true };
  if (answer.kind === "owned") return { state: "pending", showRestore: true };
  return { state: "not-found", showRestore: true };
}
