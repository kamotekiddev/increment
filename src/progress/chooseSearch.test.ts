import { chooseSections, createLabel, highlightSegments, noResultsText, rowDetail, searchRows, statusLine, type ChooseExercise } from "./chooseSearch";

const ex = (exerciseId: number, name: string, trained: { topSet: string; date: string } | null = null): ChooseExercise => ({
  exerciseId,
  name,
  trained,
});

const list: ChooseExercise[] = [
  ex(1, "Barbell bench press", { topSet: "60 kg × 8", date: "Thu, 12 Nov" }),
  ex(2, "Pull-up", { topSet: "10 reps", date: "Mon, 2 Nov" }),
  ex(3, "Incline bench press"),
  ex(4, "Weighted pull-up"),
  ex(5, "Barbell squat"),
];

describe("chooseSections", () => {
  it("splits trained recently from not trained yet, keeping order", () => {
    const s = chooseSections(list);
    expect(s.trained.map((e) => e.exerciseId)).toEqual([1, 2]);
    expect(s.untrained.map((e) => e.exerciseId)).toEqual([3, 4, 5]);
  });
});

describe("searchRows", () => {
  it("blank query keeps trained first then the rest", () => {
    expect(searchRows([list[2], list[0]], " ").map((e) => e.exerciseId)).toEqual([1, 3]);
  });

  it("finds a match after a letter whose lowercase is longer", () => {
    const incline: ChooseExercise = { exerciseId: 9, name: "İncline press", trained: null };
    expect(searchRows([incline], "press").map((e) => e.exerciseId)).toEqual([9]);
  });

  it("matches anywhere in the name, any case, trained first", () => {
    expect(searchRows(list, "PULL").map((e) => e.exerciseId)).toEqual([2, 4]);
    expect(searchRows(list, "bench").map((e) => e.exerciseId)).toEqual([1, 3]);
    expect(searchRows([list[2], list[0]], "bench").map((e) => e.exerciseId)).toEqual([1, 3]);
  });

  it("is empty when nothing matches", () => {
    expect(searchRows(list, "deadlift")).toEqual([]);
  });
});

describe("statusLine", () => {
  it("counts results, singular for one", () => {
    expect(statusLine(4)).toBe("4 results · trained first");
    expect(statusLine(1)).toBe("1 result · trained first");
  });
});

describe("rowDetail", () => {
  it("shows top set and date for trained, Not trained yet otherwise", () => {
    expect(rowDetail(list[0])).toBe("60 kg × 8 · Thu, 12 Nov");
    expect(rowDetail(list[2])).toBe("Not trained yet");
  });
});

describe("highlightSegments", () => {
  it("marks the match without changing the text's case", () => {
    expect(highlightSegments("Barbell bench press", "BENCH")).toEqual([
      { text: "Barbell ", match: false },
      { text: "bench", match: true },
      { text: " press", match: false },
    ]);
  });

  it("marks every occurrence", () => {
    expect(highlightSegments("Pull-up pull", "pull")).toEqual([
      { text: "Pull", match: true },
      { text: "-up ", match: false },
      { text: "pull", match: true },
    ]);
  });

  it("returns the whole name unmarked for a blank query or no match", () => {
    expect(highlightSegments("Squat", " ")).toEqual([{ text: "Squat", match: false }]);
    expect(highlightSegments("Squat", "zz")).toEqual([{ text: "Squat", match: false }]);
  });

  it("keeps offsets right when lowercasing changes a letter's length (İ lowercases to two code units)", () => {
    expect(highlightSegments("İncline press", "press")).toEqual([
      { text: "İncline ", match: false },
      { text: "press", match: true },
    ]);
    expect(highlightSegments("İncline press", "PRESS")).toEqual([
      { text: "İncline ", match: false },
      { text: "press", match: true },
    ]);
  });
});

describe("no results", () => {
  it("builds the card copy and capitalised Create label", () => {
    expect(noResultsText("landmine")).toEqual({
      title: "No exercise called “landmine”",
      body: "Progress shows exercises from your Library. Check the spelling, or add it as your own exercise.",
    });
    expect(createLabel("  landmine press ")).toBe("Create “Landmine press”");
  });
});
