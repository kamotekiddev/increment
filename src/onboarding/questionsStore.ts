import { createStore } from "zustand/vanilla";
import type { StoreApi } from "zustand/vanilla";

import { defaultDraft, type QuestionsDraft } from "./questionsDraft";
import type { OnboardingState } from "./onboardingStore";

export interface QuestionsState {
  draft: QuestionsDraft;
  /** True once the lifter reached Quick start through Units' Continue: "Default" tags give way to their answers. Kept outside the draft so the draft equals the defaults when nothing was answered. */
  answered: boolean;
  markAnswered: () => void;
  /** True while a Quick start screen is in the navigation stack (it sets this on mount, clears it on unmount). Navigation state, not an answer: `reset` leaves it alone. */
  quickStartOpen: boolean;
  setQuickStartOpen: (open: boolean) => void;
  /** True once a Quick start row was tapped to change one answer. Skip then just returns to that Quick start and keeps the draft. `reset` clears it. */
  editingFromRow: boolean;
  setEditingFromRow: (editing: boolean) => void;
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
    quickStartOpen: false,
    setQuickStartOpen: (quickStartOpen) => set({ quickStartOpen }),
    editingFromRow: false,
    setEditingFromRow: (editingFromRow) => set({ editingFromRow }),
    update: (change) => set((s) => ({ draft: change(s.draft) })),
    reset: () => set({ draft: defaultDraft(), answered: false, editingFromRow: false }),
  }));
  onboarding?.subscribe((s, prev) => {
    if (s.onboarded && !prev.onboarded) store.getState().reset();
  });
  return store;
}
