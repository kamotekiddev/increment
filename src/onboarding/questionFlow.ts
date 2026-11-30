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

/** "Answer the questions instead": drops the Quick start defaults and any answers (back to the defaults, not answered) and returns Goal. */
export function answerInstead(store: Pick<StoreApi<QuestionsState>, "getState">): "/goal" {
  store.getState().reset();
  return "/goal";
}

/**
 * How to reach Quick start: back to the one already in the stack (a question was opened from a Quick start row), else a
 * normal push (Skip or Units' Continue in the first run). Never a second Quick start.
 */
export function quickStartNav(store: Pick<StoreApi<QuestionsState>, "getState">): "dismissTo" | "push" {
  return store.getState().quickStartOpen ? "dismissTo" : "push";
}

/**
 * Skip: drops the answers given so far (the draft returns to the defaults) and returns where to go. A question opened
 * from a Quick start row is the exception: Skip just returns to that Quick start and keeps the draft, so a unit or
 * answer picked there is not lost. "Answer the questions instead" ends that exception (it resets the draft).
 */
export function skipQuestions(store: Pick<StoreApi<QuestionsState>, "getState">): typeof QUICK_START {
  if (!store.getState().editingFromRow) store.getState().reset();
  return QUICK_START;
}
