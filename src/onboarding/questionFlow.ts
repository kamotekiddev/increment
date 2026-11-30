import type { StoreApi } from "zustand/vanilla";

import type { QuestionsState } from "./questionsStore";

/** The five questions in order. Pure: the order, the step labels and where Continue, Back and Skip go. */
export const QUESTIONS = ["goal", "experience", "schedule", "equipment", "units"] as const;
export type Question = (typeof QUESTIONS)[number];

export const QUESTION_COUNT = QUESTIONS.length;

/** Quick start, where Skip lands and (temporarily, until Your plan exists) Units' Continue lands. */
const QUICK_START = "/quick-start";

export type QuestionRoute = "/goal" | "/experience" | "/schedule" | "/equipment" | "/units";

/** 1-based position of a question: the filled segments of the progress bar. */
export function stepNumber(q: Question): number {
  return QUESTIONS.indexOf(q) + 1;
}

export function stepLabel(q: Question): string {
  return `Step ${stepNumber(q)} of ${QUESTION_COUNT}`;
}

export function continueRoute(q: Question): QuestionRoute | typeof QUICK_START {
  const next = QUESTIONS[QUESTIONS.indexOf(q) + 1];
  return next ? (`/${next}` as QuestionRoute) : QUICK_START;
}

export function backRoute(q: Question): QuestionRoute | "/welcome" {
  const prev = QUESTIONS[QUESTIONS.indexOf(q) - 1];
  return prev ? (`/${prev}` as QuestionRoute) : "/welcome";
}

/** Continue: where the question's Continue goes. Units' Continue also marks the draft answered, so Quick start shows the lifter's answers. */
export function continueFrom(q: Question, store: Pick<StoreApi<QuestionsState>, "getState">): ReturnType<typeof continueRoute> {
  if (q === "units") store.getState().markAnswered();
  return continueRoute(q);
}

/** Skip: drops the answers given so far (the draft returns to the defaults) and returns where to go. */
export function skipQuestions(store: Pick<StoreApi<QuestionsState>, "getState">): typeof QUICK_START {
  store.getState().reset();
  return QUICK_START;
}
