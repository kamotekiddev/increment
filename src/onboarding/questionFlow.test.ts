import { createQuestionsStore } from "./questionsStore";
import { defaultDraft, setGoal, setUnits } from "./questionsDraft";
import { QUESTION_COUNT, answerInstead, backRoute, continueNav, continueRoute, quickStartNav, skipQuestions, stepLabel } from "./questionFlow";

describe("question flow", () => {
  it("has five questions in order, with Step N of 5 labels", () => {
    expect(QUESTION_COUNT).toBe(5);
    expect(stepLabel("goal")).toBe("Step 1 of 5");
    expect(stepLabel("experience")).toBe("Step 2 of 5");
    expect(stepLabel("units")).toBe("Step 5 of 5");
  });

  it("Continue pushes the next question; on Units it opens Your plan", () => {
    const store = createQuestionsStore();
    expect(continueNav("goal", store)).toEqual({ route: "/experience", method: "push" });
    expect(continueNav("units", store)).toEqual({ route: "/your-plan", method: "push" });
  });

  it("Continue on Units returns to the Quick start already in the stack, never a second plan screen", () => {
    const store = createQuestionsStore();
    store.getState().setQuickStartOpen(true);
    expect(continueNav("units", store)).toEqual({ route: "/quick-start", method: "dismissTo" });
    expect(continueNav("goal", store)).toEqual({ route: "/experience", method: "push" });
  });

  it("Continue goes to the next question; Units goes to Your plan", () => {
    expect(continueRoute("goal")).toBe("/experience");
    expect(continueRoute("experience")).toBe("/schedule");
    expect(continueRoute("schedule")).toBe("/equipment");
    expect(continueRoute("equipment")).toBe("/units");
    expect(continueRoute("units")).toBe("/your-plan");
  });

  it("Back goes to the previous question; Goal goes back to Welcome", () => {
    expect(backRoute("goal")).toBe("/welcome");
    expect(backRoute("experience")).toBe("/goal");
    expect(backRoute("units")).toBe("/equipment");
  });

  it("Skip clears the draft to the defaults and opens Quick start", () => {
    const store = createQuestionsStore();
    store.getState().update((d) => setUnits(setGoal(d, "lose-fat"), "lb"));
    expect(skipQuestions(store)).toBe("/quick-start");
    expect(store.getState().draft.goal).toBe("stay-fit");
    expect(store.getState().draft.units).toBe("kg");
  });

  it("Skip from a question opened on Quick start returns there and keeps the draft", () => {
    const store = createQuestionsStore();
    store.getState().setQuickStartOpen(true);
    store.getState().setEditingFromRow(true);
    store.getState().update((d) => setUnits(setGoal(d, "lose-fat"), "lb"));
    expect(skipQuestions(store)).toBe("/quick-start");
    expect(store.getState().draft.goal).toBe("lose-fat");
    expect(store.getState().draft.units).toBe("lb");
  });

  it("Skip after \"Answer the questions instead\" resets, even though Quick start is still in the stack", () => {
    const store = createQuestionsStore();
    store.getState().setQuickStartOpen(true);
    store.getState().setEditingFromRow(true);
    answerInstead(store);
    store.getState().update((d) => setGoal(d, "get-stronger"));
    expect(skipQuestions(store)).toBe("/quick-start");
    expect(store.getState().draft).toEqual(defaultDraft());
  });

  it("Skip also clears the answered state", () => {
    const store = createQuestionsStore();
    store.getState().markAnswered();
    skipQuestions(store);
    expect(store.getState().answered).toBe(false);
  });

  it("the route helpers are pure: continueRoute never touches the draft", () => {
    const store = createQuestionsStore();
    continueRoute("units");
    expect(store.getState().answered).toBe(false);
  });

  it("Answer the questions instead resets the draft and answered, then opens Goal", () => {
    const store = createQuestionsStore();
    store.getState().update((d) => setUnits(setGoal(d, "lose-fat"), "lb"));
    store.getState().markAnswered();
    expect(answerInstead(store)).toBe("/goal");
    expect(store.getState().draft).toEqual(defaultDraft());
    expect(store.getState().answered).toBe(false);
  });

  it("reaches Quick start by push, or by returning to the one already in the stack", () => {
    const store = createQuestionsStore();
    expect(quickStartNav(store)).toBe("push");
    store.getState().setQuickStartOpen(true);
    expect(quickStartNav(store)).toBe("dismissTo");
    skipQuestions(store);
    expect(quickStartNav(store)).toBe("dismissTo");
    store.getState().setQuickStartOpen(false);
    expect(quickStartNav(store)).toBe("push");
  });

  it("a fresh store has the default draft and is not answered; answered survives answer changes, reset clears it", () => {
    const store = createQuestionsStore();
    store.getState().update((d) => setUnits(d, "lb"));
    expect(store.getState().answered).toBe(false);
    store.getState().markAnswered();
    store.getState().update((d) => setGoal(d, "lose-fat"));
    expect(store.getState().answered).toBe(true);
    store.getState().reset();
    expect(store.getState().answered).toBe(false);
  });
});
