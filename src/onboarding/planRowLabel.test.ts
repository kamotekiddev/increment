import { exerciseCountLabel, planRowLabel } from "./planRowLabel";

const MON = 1 << 0;
const THU = 1 << 3;
const FRI = 1 << 4;

describe("plan row label", () => {
  it("counts exercises, singular and plural", () => {
    expect(exerciseCountLabel(0)).toBe("0 exercises");
    expect(exerciseCountLabel(1)).toBe("1 exercise");
    expect(exerciseCountLabel(4)).toBe("4 exercises");
  });

  it("reads a row as name, days and exercise count", () => {
    expect(planRowLabel({ name: "Upper", days: MON | THU, exerciseCount: 4 })).toBe("Upper, Monday and Thursday, 4 exercises");
    expect(planRowLabel({ name: "Legs", days: FRI, exerciseCount: 1 })).toBe("Legs, Friday, 1 exercise");
    expect(planRowLabel({ name: "Push", days: 0, exerciseCount: 5 })).toBe("Push, No days, 5 exercises");
  });
});
