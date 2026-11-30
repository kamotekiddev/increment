import { useStore } from "zustand";

import { onboardingStore } from "./useOnboarded";
import { createQuestionsStore } from "./questionsStore";

/** The app's one draft of the lifter's answers. In memory only; resets when onboarding finishes. */
export const questionsStore = createQuestionsStore(onboardingStore);

/** The draft and its change functions, for the question screens. Re-renders when an answer changes. */
export function useQuestions() {
  return useStore(questionsStore);
}
