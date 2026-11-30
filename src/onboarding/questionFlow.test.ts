import { createQuestionsStore } from "./questionsStore";
import { setGoal, setUnits } from "./questionsDraft";
import { QUESTION_COUNT, backRoute, continueFrom, continueRoute, skipQuestions, stepLabel } from "./questionFlow";

describe("question flow", () => {
  it("has five questions in order, with Step N of 5 labels", () => {
    expect(QUESTION_COUNT).toBe(5);
    expect(stepLabel("goal")).toBe("Step 1 of 5");
    expect(stepLabel("experience")).toBe("Step 2 of 5");
    expect(stepLabel("units")).toBe("Step 5 of 5");
  });

  it("Continue goes to the next question; Units goes to Quick start (temporary)", () => {
    expect(continueRoute("goal")).toBe("/experience");
    expect(continueRoute("experience")).toBe("/schedule");
    expect(continueRoute("schedule")).toBe("/equipment");
    expect(continueRoute("equipment")).toBe("/units");
    expect(continueRoute("units")).toBe("/quick-start");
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

  it("Skip also clears the answered state", () => {
    const store = createQuestionsStore();
    store.getState().markAnswered();
    skipQuestions(store);
    expect(store.getState().answered).toBe(false);
  });

  it("Continue on Units marks the draft answered and opens Quick start; the other questions do not", () => {
    const store = createQuestionsStore();
    expect(store.getState().answered).toBe(false);
    expect(continueFrom("equipment", store)).toBe("/units");
    expect(store.getState().answered).toBe(false);
    expect(continueFrom("units", store)).toBe("/quick-start");
    expect(store.getState().answered).toBe(true);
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
