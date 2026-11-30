import library from "@/db/library/exercises.json";
import { FREE_ROUTINE_LIMIT } from "@/routines/routineLimit";

import { generatePlan } from "./planGenerator";
import { EXERCISE_LISTS } from "./planLists";
import { defaultDraft, type Equipment, type Experience, type Goal, type QuestionsDraft } from "./questionsDraft";

const draft = (over: Partial<QuestionsDraft>): QuestionsDraft => ({ ...defaultDraft(), ...over });
const mask = (...days: number[]) => days.reduce((m, d) => m | (1 << d), 0);

describe("generatePlan", () => {
  it("gives the Starter plan for the default draft", () => {
    expect(generatePlan(defaultDraft())).toEqual([
      {
        name: "Full body A",
        days: mask(0, 4),
        exercises: ["Barbell Squat", "Barbell Bench Press - Medium Grip", "Bent Over Barbell Row", "Barbell Shoulder Press"],
        setup: { sets: 3, repMin: 10, repMax: 15, restS: 60 },
      },
      {
        name: "Full body B",
        days: mask(2),
        exercises: ["Romanian Deadlift", "Dumbbell Bench Press", "Wide-Grip Lat Pulldown", "Leg Press"],
        setup: { sets: 3, repMin: 10, repMax: 15, restS: 60 },
      },
    ]);
  });

  it("is the same for the same draft", () => {
    const d = draft({ days: [0, 1, 2, 3, 4], goal: "build-muscle" });
    expect(generatePlan(d)).toEqual(generatePlan(d));
  });

  it.each([
    [[0, 3], ["Upper", "Lower"], [mask(0), mask(3)]],
    [[0, 2, 4], ["Full body A", "Full body B"], [mask(0, 4), mask(2)]],
    [[0, 1, 3, 4], ["Upper", "Lower"], [mask(0, 3), mask(1, 4)]],
    [[0, 1, 2, 3, 4], ["Push", "Pull", "Legs"], [mask(0, 3), mask(1, 4), mask(2)]],
    [[0, 1, 2, 3, 4, 5], ["Push", "Pull", "Legs"], [mask(0, 3), mask(1, 4), mask(2, 5)]],
  ])("splits %j into %j on the right days", (days, names, dayMasks) => {
    const plan = generatePlan(draft({ days }));
    expect(plan.map((r) => r.name)).toEqual(names);
    expect(plan.map((r) => r.days)).toEqual(dayMasks);
  });

  it("puts A on Tue and Sat and B on Thu for Tue, Thu, Sat", () => {
    const plan = generatePlan(draft({ days: [1, 3, 5] }));
    expect(plan.map((r) => [r.name, r.days])).toEqual([
      ["Full body A", mask(1, 5)],
      ["Full body B", mask(3)],
    ]);
  });

  it.each<[Goal, number, number, number, number]>([
    ["get-stronger", 4, 3, 6, 150],
    ["build-muscle", 3, 8, 12, 90],
    ["stay-fit", 3, 10, 15, 60],
    ["lose-fat", 3, 8, 12, 60],
  ])("%s sets the setup, Experienced adds one set", (goal, sets, repMin, repMax, restS) => {
    for (const experience of ["just-starting", "some-experience"] as Experience[]) {
      expect(generatePlan(draft({ goal, experience }))[0].setup).toEqual({ sets, repMin, repMax, restS });
    }
    expect(generatePlan(draft({ goal, experience: "experienced" }))[0].setup).toEqual({ sets: sets + 1, repMin, repMax, restS });
  });

  it("gives 4 exercises to Just starting and 5 to the rest, the first 4 being the same", () => {
    const days = [0, 1, 2, 3, 4];
    const start = generatePlan(draft({ days, experience: "just-starting" }));
    const some = generatePlan(draft({ days, experience: "some-experience" }));
    const exp = generatePlan(draft({ days, experience: "experienced" }));
    start.forEach((r, i) => {
      expect(r.exercises).toHaveLength(4);
      expect(some[i].exercises).toHaveLength(5);
      expect(exp[i].exercises).toHaveLength(5);
      expect(some[i].exercises.slice(0, 4)).toEqual(r.exercises);
    });
  });

  it("never exceeds the free routine limit", () => {
    for (let n = 2; n <= 6; n++) {
      const days = [0, 1, 2, 3, 4, 5].slice(0, n);
      expect(generatePlan(draft({ days })).length).toBeLessThanOrEqual(FREE_ROUTINE_LIMIT);
    }
  });

  it("treats no equipment as Full gym and lets the richest ticked level win", () => {
    const full = generatePlan(draft({ equipment: ["full-gym"] }));
    expect(generatePlan(draft({ equipment: [] }))).toEqual(full);
    expect(generatePlan(draft({ equipment: ["dumbbells", "full-gym", "home-barbell"] }))).toEqual(full);
    const barbell = generatePlan(draft({ equipment: ["home-barbell"] }));
    expect(generatePlan(draft({ equipment: ["dumbbells", "home-barbell"] }))).toEqual(barbell);
    expect(barbell).not.toEqual(full);
    const dumbbells = generatePlan(draft({ equipment: ["dumbbells", "bodyweight"] }));
    expect(dumbbells).not.toEqual(full);
    expect(dumbbells).not.toEqual(barbell);
    // Full gym is richer than Bodyweight, so it still wins.
    expect(generatePlan(draft({ equipment: ["bodyweight", "full-gym"] }))).toEqual(full);
  });

  it("gives bodyweight lists when only Bodyweight only is ticked", () => {
    const plan = generatePlan(draft({ equipment: ["bodyweight"], days: [0, 2, 4] }));
    expect(plan.length).toBeGreaterThan(0);
    const lists = EXERCISE_LISTS.bodyweight!;
    for (const r of plan) expect(r.exercises).toEqual(lists[r.name as keyof typeof lists].slice(0, r.exercises.length));
    expect(plan).not.toEqual(generatePlan(draft({ equipment: ["full-gym"], days: [0, 2, 4] })));
  });
});

describe("exercise lists", () => {
  const seeded = new Map(library.map((e) => [e.name, e]));
  const allowed: Record<Equipment, readonly string[] | "all"> = {
    "full-gym": "all",
    "home-barbell": ["barbell", "ez bar", "dumbbell", "kettlebell", "bodyweight"],
    dumbbells: ["dumbbell", "kettlebell", "bodyweight"],
    bodyweight: ["bodyweight"],
  };

  for (const [level, lists] of Object.entries(EXERCISE_LISTS) as [Equipment, NonNullable<(typeof EXERCISE_LISTS)[Equipment]>][]) {
    it(`${level}: all 7 routine types have 5 distinct seeded exercises that fit the level`, () => {
      expect(Object.keys(lists).sort()).toEqual(["Full body A", "Full body B", "Legs", "Lower", "Pull", "Push", "Upper"]);
      for (const names of Object.values(lists)) {
        expect(names).toHaveLength(5);
        expect(new Set(names).size).toBe(5);
        for (const name of names) {
          const e = seeded.get(name);
          expect(e).toBeDefined();
          const ok = allowed[level];
          if (ok !== "all") expect(ok).toContain(e?.equipment);
        }
      }
    });
  }

  it("has Full gym lists", () => {
    expect(EXERCISE_LISTS["full-gym"]).toBeDefined();
  });
});
