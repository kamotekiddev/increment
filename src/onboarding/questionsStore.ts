import { createStore } from "zustand/vanilla";
import type { StoreApi } from "zustand/vanilla";

import { defaultDraft, type QuestionsDraft } from "./questionsDraft";
import type { OnboardingState } from "./onboardingStore";

export interface QuestionsState {
  draft: QuestionsDraft;
  /** True once the lifter reached Quick start through Units' Continue: "Default" tags give way to their answers. Kept outside the draft so the draft equals the defaults when nothing was answered. */
  answered: boolean;
  markAnswered: () => void;
  /** Replaces the draft with the result of a change function from `questionsDraft`. */
  update: (change: (d: QuestionsDraft) => QuestionsDraft) => void;
  /** Back to the defaults: on Skip and when onboarding finishes. */
  reset: () => void;
}

/** The draft as shared in-memory state. Writes nothing; killing the app discards it. Resets when onboarding finishes. */
export function createQuestionsStore(onboarding?: Pick<StoreApi<OnboardingState>, "subscribe">) {
  const store = createStore<QuestionsState>((set) => ({
    draft: defaultDraft(),
    answered: false,
    markAnswered: () => set({ answered: true }),
    update: (change) => set((s) => ({ draft: change(s.draft) })),
    reset: () => set({ draft: defaultDraft(), answered: false }),
  }));
  onboarding?.subscribe((s, prev) => {
    if (s.onboarded && !prev.onboarded) store.getState().reset();
  });
  return store;
}
