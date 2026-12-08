import type { WelcomeBackProState } from "./welcomeBackPro";

/** What sits at the right of the row: the Active status, the Restore purchase link, or the checking spinner. */
export type WelcomeBackProRight = "active" | "restore" | "checking";

/** Welcome back's "Increment Pro" row (frames `DataRestore` and `DataRestoreNotFound`): the left text and what sits at the right. */
export function welcomeBackProText(state: WelcomeBackProState): { text: string; right: WelcomeBackProRight } {
  switch (state) {
    case "found":
      return { text: "Unlocked on this phone", right: "active" };
    case "not-found":
      return { text: "Not found on this account", right: "restore" };
    case "checking":
      return { text: "Checking for Increment Pro", right: "checking" };
    case "pending":
      return { text: "Purchase still processing", right: "restore" };
    case "could-not-check":
      return { text: "Couldn't check for Pro", right: "restore" };
  }
}
